<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost", "root", "", "sound_therapy");

if ($conn->connect_error) {
    die(json_encode(["error" => "Database connection failed"]));
}

$mood_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if ($mood_id > 0) {
    // Fetch Mood Details
    $stmt = $conn->prepare("SELECT * FROM moods WHERE id = ?");
    $stmt->bind_param("i", $mood_id);
    $stmt->execute();
    $mood = $stmt->get_result()->fetch_assoc();

    // Fetch Track Details
    $track_stmt = $conn->prepare("SELECT title, file_path FROM tracks WHERE mood_id = ? LIMIT 1");
    $track_stmt->bind_param("i", $mood_id);
    $track_stmt->execute();
    $track = $track_stmt->get_result()->fetch_assoc();

    echo json_encode(['mood' => $mood, 'track' => $track]);
} else {
    echo json_encode(['error' => 'Invalid ID']);
}

$conn->close();
?>
