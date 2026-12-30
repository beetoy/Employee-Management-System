<?php
// Configure these values in your local environment. Do not commit credentials.
$server = getenv('EMS_DB_SERVER') ?: 'localhost\\SQLEXPRESS';
$database = getenv('EMS_DB_DATABASE') ?: 'EMS';

$connectionOptions = [
    'Database' => $database,
    'TrustServerCertificate' => true,
    'Encrypt' => false,
    'LoginTimeout' => 5,
];

$username = getenv('EMS_DB_USERNAME');
$password = getenv('EMS_DB_PASSWORD');

// If credentials are supplied, use SQL Server authentication. Otherwise the
// SQLSRV driver uses the current Windows account (when supported/configured).
if ($username !== false && $username !== '') {
    $connectionOptions['UID'] = $username;
    $connectionOptions['PWD'] = $password === false ? '' : $password;
}

$conn = sqlsrv_connect($server, $connectionOptions);
?>
