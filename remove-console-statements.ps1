// PowerShell script to remove all console statements from TypeScript/JavaScript files
// This will remove console.log, console.error, console.warn, console.info statements

$projectPath = "c:\Users\mahes\Downloads\sruaiml-main (3)\sruaiml-main"
$filesToProcess = @(
    "src\hooks\useEnhancedUserProfile.tsx",
    "src\components\profile\SimpleProfilePage.tsx", 
    "src\services\mongoProfileService.ts",
    "src\components\admin\NotificationManager.tsx",
    "src\components\admin\PointsManager.tsx",
    "src\components\admin\UnifiedPointsManager.tsx",
    "src\services\transactionDataService.ts",
    "src\components\admin\TransactionDataViewer.tsx",
    "src\components\admin\UserAnalytics.tsx",
    "src\components\events\EventsAndClubsPage.tsx",
    "src\components\events\CreateEventPage.tsx",
    "src\components\store\EnhancedRewardsStore.tsx",
    "src\components\ui\contact.tsx",
    "src\components\ui\contact-demo.tsx",
    "src\services\dataMigration.ts",
    "src\services\mongodb.ts",
    "src\components\test\MongoDBTestPage.tsx",
    "src\components\profile\EditProfileDialog.tsx",
    "src\hooks\useAuth.tsx",
    "src\lib\database-service.ts",
    "src\components\profile\ProfileCompletionDialog.tsx",
    "src\hooks\useDatabaseHooks.tsx"
)

foreach ($file in $filesToProcess) {
    $fullPath = Join-Path $projectPath $file
    if (Test-Path $fullPath) {
        Write-Host "Processing: $file"
        $content = Get-Content $fullPath -Raw
        
        # Remove console.log statements
        $content = $content -replace 'console\.log\([^;]*\);?', ''
        
        # Remove console.error statements 
        $content = $content -replace 'console\.error\([^;]*\);?', ''
        
        # Remove console.warn statements
        $content = $content -replace 'console\.warn\([^;]*\);?', ''
        
        # Remove console.info statements
        $content = $content -replace 'console\.info\([^;]*\);?', ''
        
        # Clean up any double empty lines
        $content = $content -replace '\n\s*\n\s*\n', "`n`n"
        
        Set-Content $fullPath $content -NoNewline
        Write-Host "Cleaned: $file"
    } else {
        Write-Host "File not found: $file"
    }
}

Write-Host "Console statement removal complete!"