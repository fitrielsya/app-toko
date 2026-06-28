<?php
session_start();

// Jika sudah login, langsung ke dashboard
if (isset($_SESSION['user'])) {
    header("Location: dashboard.php");
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = $_POST['username'] ?? '';
    $password = $_POST['password'] ?? '';

    if ($username === 'admin' && $password === '12345') {
        $_SESSION['user'] = 'admin';
        header("Location: dashboard.php");
        exit;
    } else {
        $error = "Username atau password salah!";
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - Inventory Management</title>
    <link rel="stylesheet" href="style.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
            padding: 0;
        }
        .login-card {
            width: 100%;
            max-width: 400px;
            text-align: center;
        }
        .login-logo {
            justify-content: center;
            margin-bottom: 2rem;
            flex-direction: column;
            gap: 1rem;
        }
        .login-form .form-group {
            margin-bottom: 1.5rem;
            width: 100%;
        }
        .login-form .btn-save {
            width: 100%;
            justify-content: center;
            margin-top: 1rem;
        }
        .error-msg {
            color: #fb7185;
            background-color: rgba(251, 113, 133, 0.1);
            padding: 0.75rem;
            border-radius: 8px;
            margin-bottom: 1.5rem;
            font-size: 0.9rem;
            border: 1px solid rgba(251, 113, 133, 0.3);
        }
    </style>
</head>
<body>
    <div class="card login-card">
        <div class="logo-area login-logo">
            <div class="logo-icon">
                <i class="fa-solid fa-box"></i>
            </div>
            <div class="logo-text">
                <h1>Daftar Barang</h1>
                <p>INVENTORY MANAGEMENT</p>
            </div>
        </div>
        
        <?php if($error): ?>
            <div class="error-msg"><?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>

        <form class="login-form" action="login.php" method="POST">
            <div class="form-group">
                <div class="input-wrapper">
                    <i class="fa-solid fa-user"></i>
                    <input type="text" name="username" placeholder="Username" required>
                </div>
            </div>
            <div class="form-group">
                <div class="input-wrapper">
                    <i class="fa-solid fa-lock"></i>
                    <input type="password" name="password" placeholder="Password" required>
                </div>
            </div>
            <button type="submit" class="btn-save">
                <i class="fa-solid fa-right-to-bracket"></i> Login
            </button>
        </form>
    </div>
</body>
</html>
