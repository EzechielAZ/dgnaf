# ===============================================================
# git-push-temp.ps1
# Bascule temporairement le pare-feu en Allow, fait add + commit + push,
# puis restaure l'etat exact (finally). Idempotent.
#
# Usage :
#   powershell -ExecutionPolicy Bypass -File .\git-push-temp.ps1
#   powershell -ExecutionPolicy Bypass -File .\git-push-temp.ps1 "feat: ma modif"
# ===============================================================

param(
    [string]$commitMessage = ""
)

# -- Parametres -----------------------------------------------
$projectPath = "E:\FONDATION-ECOMMERCE"
$remote      = "origin"
$branch      = ""

# -- 0. Verifie que git est disponible ------------------------
$gitExe = (Get-Command git -ErrorAction SilentlyContinue).Source
if (-not $gitExe) {
    Write-Host "ERREUR : git introuvable dans le PATH." -ForegroundColor Red
    exit 1
}
Write-Host "Git detecte : $gitExe" -ForegroundColor DarkGray
Write-Host ""

# -- 1. Sauvegarde de l'etat du pare-feu ----------------------
$originalState = @{}
Get-NetFirewallProfile -Name Domain,Private,Public | ForEach-Object {
    $originalState[$_.Name] = $_.DefaultOutboundAction
}

Write-Host "=== Etat initial du pare-feu ===" -ForegroundColor Cyan
$originalState.GetEnumerator() | ForEach-Object {
    Write-Host "  $($_.Key) : DefaultOutboundAction = $($_.Value)"
}
Write-Host ""

$success   = $false
$startTime = Get-Date

try {
    # -- 2. Bascule Allow -------------------------------------
    Set-NetFirewallProfile -Name Domain,Private,Public -DefaultOutboundAction Allow
    Write-Host "Outbound temporairement autorise." -ForegroundColor Yellow
    Write-Host ""

    # -- 3. Test connectivite GitHub --------------------------
    Write-Host "Test connectivite github.com (port 443)..." -ForegroundColor Cyan
    $test = Test-NetConnection -ComputerName github.com -Port 443 -WarningAction SilentlyContinue
    if (-not $test.TcpTestSucceeded) {
        throw "github.com:443 injoignable."
    }
    Write-Host "  OK github.com:443 joignable ($($test.RemoteAddress))" -ForegroundColor Green
    Write-Host ""

    Push-Location $projectPath
    try {
        # -- 4. Determine la branche courante -----------------
        if (-not $branch) {
            $branch = (& $gitExe rev-parse --abbrev-ref HEAD).Trim()
            if ($LASTEXITCODE -ne 0) { throw "Impossible de determiner la branche courante." }
        }
        Write-Host "Branche : $branch" -ForegroundColor DarkGray

        # -- 5. git add . -------------------------------------
        Write-Host ""
        Write-Host "== git add . ==" -ForegroundColor Cyan
        & $gitExe add .
        if ($LASTEXITCODE -ne 0) { throw "git add a echoue (exit $LASTEXITCODE)" }

        # -- 6. Detecte s'il y a quelque chose a commit -------
        $staged = (& $gitExe diff --cached --name-only)
        $hasStaged = $staged -and ($staged.Trim().Length -gt 0)

        if (-not $hasStaged) {
            Write-Host "  Rien a committer - le working tree est deja propre." -ForegroundColor Yellow
        } else {
            Write-Host "  Fichiers a committer :" -ForegroundColor DarkGray
            $staged | ForEach-Object {
                if ($_.Trim()) { Write-Host "    + $_" -ForegroundColor DarkGray }
            }
        }

        # -- 7. git commit ------------------------------------
        if ($hasStaged) {
            Write-Host ""
            Write-Host "== git commit ==" -ForegroundColor Cyan

            if (-not $commitMessage) {
                $stamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
                $commitMessage = "chore: update $stamp"
            }
            Write-Host "  Message : $commitMessage" -ForegroundColor DarkGray

            & $gitExe commit -m $commitMessage
            if ($LASTEXITCODE -ne 0) { throw "git commit a echoue (exit $LASTEXITCODE)" }
        }

        # -- 8. git push --------------------------------------
        Write-Host ""
        Write-Host "== git push $remote $branch ==" -ForegroundColor Cyan
        & $gitExe push $remote $branch
        if ($LASTEXITCODE -ne 0) { throw "git push a echoue (exit $LASTEXITCODE)" }
    } finally {
        Pop-Location
    }

    $success = $true
    Write-Host ""
    Write-Host "Push termine avec succes." -ForegroundColor Green
}
catch {
    Write-Host ""
    Write-Host "ECHEC : $($_.Exception.Message)" -ForegroundColor Red
}
finally {
    # -- 9. Restauration du pare-feu --------------------------
    Write-Host ""
    Write-Host "=== Restauration du pare-feu ===" -ForegroundColor Cyan
    foreach ($name in $originalState.Keys) {
        Set-NetFirewallProfile -Name $name -DefaultOutboundAction $originalState[$name]
        Write-Host "  $name : DefaultOutboundAction = $($originalState[$name])" -ForegroundColor DarkGray
    }

    $restored = $true
    Get-NetFirewallProfile -Name Domain,Private,Public | ForEach-Object {
        if ($_.DefaultOutboundAction -ne $originalState[$_.Name]) {
            $restored = $false
            Write-Host "ATTENTION : $($_.Name) non restaure." -ForegroundColor Yellow
        }
    }
    if ($restored) { Write-Host "Etat initial restaure." -ForegroundColor Green }

    $elapsed = (Get-Date) - $startTime
    Write-Host ""
    Write-Host ("Duree : {0:mm\:ss}" -f $elapsed) -ForegroundColor DarkGray
    if ($success) {
        Write-Host "Statut : SUCCESS" -ForegroundColor Green
    } else {
        Write-Host "Statut : FAILED" -ForegroundColor Red
    }
}