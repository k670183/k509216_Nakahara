<?php
if (isset($_GET['memo'])) {
    file_put_contents('memo.txt', $_GET['memo']);
    echo 'メモを書き込みました．';
    exit;
}

echo file_get_contents('memo.txt');
?>