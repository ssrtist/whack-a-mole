<?php
$src = '/var/www/html/test/whack-a-mole';
$dst = '/var/www/html/mole';

function recurse_copy($src,$dst) { 
    $dir = opendir($src); 
    @mkdir($dst); 
    while(false !== ( $file = readdir($dir)) ) { 
        if (( $file != '.' ) && ( $file != '..' )) { 
            if ( is_dir($src . '/' . $file) ) { 
                recurse_copy($src . '/' . $file,$dst . '/' . $file); 
            } 
            else { 
                copy($src . '/' . $file,$dst . '/' . $file); 
            } 
        } 
    } 
    closedir($dir); 
} 

if (is_dir($src)) {
    recurse_copy($src, $dst);
    echo "Copied successfully to mole!";
} else {
    echo "Source directory not found!";
}
?>
