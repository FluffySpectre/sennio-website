<?php

// Read the file next to this script, even when cron runs from another directory.
$config = @parse_ini_file(__DIR__ . "/.env", false, INI_SCANNER_RAW);
$apiKey = $config["STEAM_API_KEY"] ?? "";
$steamId = $config["STEAM_ID"] ?? "";
$minRecentPlaytime = filter_var(
    $config["MIN_RECENT_PLAYTIME"] ?? null,
    FILTER_VALIDATE_INT,
    ["options" => ["min_range" => 0]]
);

if (
    !is_string($apiKey) || trim($apiKey) === "" ||
    !is_string($steamId) || !preg_match('/^[0-9]+$/D', $steamId) ||
    $minRecentPlaytime === false
) {
    http_response_code(500);
    die("Missing or invalid Steam configuration. Check .env against .env.example.");
}

// try to fetch the last played games from steam
try {
    $lastPlayedGames = getLastPlayedGames($apiKey, $steamId);
} catch (Throwable $e) {
    // only output the message, the stack trace could expose the API key
    http_response_code(500);
    die("Fetching last played games failed: " . $e->getMessage());
}

// Count all recent minutes, including short plays that don't make the shelf.
$recentMinutes = array_column($lastPlayedGames, "recentPlaytime", "appID");
$totalRecentMinutes = array_sum($recentMinutes);

// if there are already saved games, check for new games, removed games
// and sort the list
$lastPlayedGames = updateLastPlayedGames($lastPlayedGames, $minRecentPlaytime);

// The two-week window moves even when a game hasn't been played again.
foreach ($lastPlayedGames as $index => $game) {
    $lastPlayedGames[$index]["recentPlaytime"] = $recentMinutes[$game["appID"]] ?? 0;
}

// add a percentage playtime value to each game entry
$lastPlayedGames = calculatePlaytimePercentage($lastPlayedGames, "recentPlaytime", $totalRecentMinutes);
$lastPlayedGames = calculatePlaytimePercentage($lastPlayedGames, "totalPlaytime");

// save the complete list to disk
save($lastPlayedGames, "save.json");

// apply blacklist filter
$blacklistFile = __DIR__ . "/blacklist.json";
if (file_exists($blacklistFile)) {
    $blacklistData = json_decode(file_get_contents($blacklistFile), true);
    $blacklist = $blacklistData["blacklist"];
    $lastPlayedGames = array_filter($lastPlayedGames, function ($g) use ($blacklist) {
        return array_search($g["appID"], $blacklist) === false;
    });
}

// limit the array to $maxGames
$maxGames = 21;
if (count($lastPlayedGames) > $maxGames) {
    array_splice($lastPlayedGames, $maxGames);
}

// strip the games information
$lastPlayedGames = array_map(function ($g) use ($minRecentPlaytime) {
    $eligible = $g["recentPlaytime"] > $minRecentPlaytime;
    return [
        "name" => $g["name"],
        "imageURL" => getLocalGameIconURL($g["appID"]),
        "mostPlayedRecently" => $eligible && (int)$g["recentPlaytimePercentage"] >= 5
    ];
}, $lastPlayedGames);

// save the final filtered list
save($lastPlayedGames, "last_played_games.json");

// FUNCTIONS
function getLastPlayedGames($apiKey, $steamId) {
    // the URL for the request to the Steam Web API for recently played games
    $url = "https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v0001/?" . http_build_query([
        "key" => $apiKey,
        "steamid" => $steamId,
        "format" => "json"
    ]);

    $response = fetchData($url);

    // convert from JSON to object
    $jsonResponse = json_decode($response, true);
    if (!is_array($jsonResponse) || !isset($jsonResponse["response"])) {
        throw new Exception("No steam data");
    }

    // steam omits "games" if nothing was played within the last two weeks
    $games = $jsonResponse["response"]["games"] ?? [];

    // filter out empty elements
    $games = array_filter($games, function ($g) {
        return isset($g) && isset($g["name"]);
    });

    $games = array_map(function ($g) {
        $appId = $g["appid"];
        $hash = $g["img_icon_url"];
        $steamImageURL = "https://shared.akamai.steamstatic.com/community_assets/images/apps/$appId/$hash.jpg";
        return [
            "appID" => $appId,
            "name" => $g["name"],
            "imageURL" => $steamImageURL,
            "totalPlaytime" => $g["playtime_forever"],
            "recentPlaytime" => $g["playtime_2weeks"]
        ];
    }, $games);

    return $games;
}

function fetchData($url) {
    // suppress the PHP warning, it would output the URL including the API key
    $response = @file_get_contents($url);
    if (!$response) {
        throw new Exception("Fetch Error!");
    }
    return $response;
}

function downloadFile($url, $localFilePath) {
    $response = fetchData($url);
    $fp = fopen($localFilePath, "w");
    fwrite($fp, $response);
    fclose($fp);
}

// UPDATED FUNCTION
function updateLastPlayedGames($lastPlayedGames, $minPlaytime) {
    // load the saved games list from disk
    $saveFile = __DIR__ . "/save.json";
    if (!file_exists($saveFile)) {
        return array_filter($lastPlayedGames, function ($g) use ($minPlaytime) {
            return $g["recentPlaytime"] > $minPlaytime;
        });
    }
    $savedLastPlayedGames = json_decode(file_get_contents($saveFile), true);
    $savedLastPlayedGames = $savedLastPlayedGames["lastPlayedGames"];

    // merge saved games into the final array first
    $finalLastPlayedGames = [];
    $finalLastPlayedGames = array_merge($finalLastPlayedGames, $savedLastPlayedGames);

    // For each game recently fetched from the API
    foreach ($lastPlayedGames as $recentGame) {
        // only update/add if recentPlaytime > $minPlaytime minutes
        if ($recentGame["recentPlaytime"] <= $minPlaytime) {
            continue;
        }

        // check if the game already exists
        $exists = false;
        foreach ($finalLastPlayedGames as $savedGame) {
            if ($savedGame["appID"] === $recentGame["appID"]) {
                $exists = true;

                // check if the total playtime has changed
                if ($recentGame["totalPlaytime"] > $savedGame["totalPlaytime"]) {
                    // remove the old game info
                    array_splice($finalLastPlayedGames, array_search($savedGame, $finalLastPlayedGames), 1);

                    // add the updated game info at the top
                    array_unshift($finalLastPlayedGames, $recentGame);
                }
                break;
            }
        }

        // if it's a brand new game and passes the $minPlaytime filter, add to the top
        if (!$exists) {
            array_unshift($finalLastPlayedGames, $recentGame);
        }
    }

    // download game icons for all games in the final array (old + newly updated)
    foreach ($finalLastPlayedGames as $game) {
        downloadGameIcon($game);
    }

    return $finalLastPlayedGames;
}

function downloadGameIcon($game) {
    if (!file_exists(__DIR__ . "/icons/")) {
        mkdir(__DIR__ . "/icons/", 0705);
    }
    if (!file_exists(__DIR__ . "/icons_original/")) {
        mkdir(__DIR__ . "/icons_original/", 0705);
    }
    $gameIcon = __DIR__ . "/icons_original/" . $game["appID"] . ".jpg";
    $targetPath = __DIR__ . "/icons";
    if (!file_exists($gameIcon)) {
        // a missing or broken icon must not prevent the list from being updated
        try {
            downloadOriginalIcon($game, $gameIcon);
            upscaleIcon($gameIcon, $targetPath);
        } catch (Throwable $e) {
            error_log("Icon for app " . $game["appID"] . " failed: " . $e->getMessage());
            // remove the original, so the icon is retried on the next run
            if (file_exists($gameIcon)) {
                unlink($gameIcon);
            }
        }
    }
}

function downloadOriginalIcon($game, $localFilePath) {
    // save.json may still contain the old URL, which doesn't serve icons of newer games
    $url = str_replace(
        "https://media.steampowered.com/steamcommunity/public/images/apps/",
        "https://shared.akamai.steamstatic.com/community_assets/images/apps/",
        $game["imageURL"]
    );
    try {
        downloadFile($url, $localFilePath);
    } catch (Exception $e) {
        // e.g. demos can use the icon of the full game, so look it up on the community page
        $page = fetchData("https://steamcommunity.com/app/" . $game["appID"]);
        $pattern = "~https://[a-z.]+\.steamstatic\.com/community_assets/images/apps/\d+/[0-9a-f]{40}\.jpg~";
        if (!preg_match($pattern, $page, $matches)) {
            throw new Exception("No icon found");
        }
        downloadFile($matches[0], $localFilePath);
    }
}

function upscaleIcon($gameIcon, $targetPath) {
    require_once __DIR__ . "/upscale_image.php";
    upscaleImage($gameIcon, $targetPath, 400);
}

function calculatePlaytimePercentage($lastPlayedGames, $playtimeProperty, $totalPlaytime = null) {
    $totalPlaytime = $totalPlaytime ?? array_sum(array_column($lastPlayedGames, $playtimeProperty));

    // avoid division-by-zero if no games or totalPlaytime is 0
    if ($totalPlaytime <= 0) {
        foreach ($lastPlayedGames as &$game) {
            $game[$playtimeProperty . "Percentage"] = 0;
        }
        return $lastPlayedGames;
    }

    foreach ($lastPlayedGames as &$game) {
        $game[$playtimeProperty . "Percentage"] = number_format(
            ($game[$playtimeProperty] / $totalPlaytime) * 100,
            2,
            ".",
            ""
        );
    }

    return $lastPlayedGames;
}

function save($lastPlayedGames, $filename) {
    $saveFile = __DIR__ . "/$filename";
    $saveData = [
        "lastUpdateTimestamp" => time(),
        "lastPlayedGames" => array_values($lastPlayedGames)
    ];
    file_put_contents($saveFile, json_encode($saveData, JSON_PRETTY_PRINT));
}

function getLocalGameIconURL($appID) {
    return "/website-backend/icons/$appID.jpg";
}
