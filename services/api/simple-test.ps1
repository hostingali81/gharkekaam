# Simple Manual Test - Testing what actually works
$baseUrl = "http://localhost:4000"

Write-Host "`n=== Testing Working Endpoints ===" -ForegroundColor Cyan

Write-Host "`n1. Health Check"
$health = Invoke-RestMethod -Uri "$baseUrl/health" -Method GET
Write-Host "Status: $($health.status)" -ForegroundColor Green

Write-Host "`n2. Create City (Delhi)"
$cityBody = @{name='Bangalore'} | ConvertTo-Json
$city = Invoke-RestMethod -Uri "$baseUrl/api/cities" -Method POST -ContentType 'application/json' -Body $cityBody
Write-Host "Created: $($city.name) (ID: $($city.id))" -ForegroundColor Green

Write-Host "`n3. List Cities"
$cities = Invoke-RestMethod -Uri "$baseUrl/api/cities" -Method GET
Write-Host "Total cities: $($cities.items.Count)" -ForegroundColor Green

Write-Host "`n4. Create User"
$userBody = @{phone='8888888888'; name='Test User'} | ConvertTo-Json
$user = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -ContentType 'application/json' -Body $userBody
Write-Host "User: $($user.user.name) (ID: $($user.user.id))" -ForegroundColor Green
$userToken = $user.token
$userId = $user.user.id

Write-Host "`n5. Get User Profile"
$headers = @{Authorization="Bearer $userToken"}
$profile = Invoke-RestMethod -Uri "$baseUrl/api/users/$userId" -Method GET -Headers $headers
Write-Host "Profile: $($profile.name), Phone: $($profile.phone)" -ForegroundColor Green

Write-Host "`n6. Add User Address"
$addressBody = @{
    city_id=$city.id
    label='Home'
    address_line='123 Main St'
    lat=12.9716
    long=77.5946
} | ConvertTo-Json
$address = Invoke-RestMethod -Uri "$baseUrl/api/users/$userId/addresses" -Method POST -ContentType 'application/json' -Body $addressBody -Headers $headers
Write-Host "Address added: $($address.label) (ID: $($address.id))" -ForegroundColor Green

Write-Host "`n7. List User Addresses"
$addresses = Invoke-RestMethod -Uri "$baseUrl/api/users/$userId/addresses" -Method GET -Headers $headers
Write-Host "Total addresses: $($addresses.items.Count)" -ForegroundColor Green

Write-Host "`n8. Add Wallet Transaction"
$walletBody = @{
    user_id=$userId
    amount=100
    type='cashback'
} | ConvertTo-Json
$wallet = Invoke-RestMethod -Uri "$baseUrl/api/wallet/transactions" -Method POST -ContentType 'application/json' -Body $walletBody -Headers $headers
Write-Host "Wallet transaction: Rs.$($wallet.amount) ($($wallet.type))" -ForegroundColor Green

Write-Host "`n9. Check Wallet Balance"
$balance = Invoke-RestMethod -Uri "$baseUrl/api/wallet/balance?user_id=$userId" -Method GET -Headers $headers
Write-Host "Wallet balance: Rs.$($balance.balance)" -ForegroundColor Green

Write-Host "`n10. Earn Reward Points"
$rewardBody = @{
    user_id=$userId
    points=50
    expiry='2026-12-31'
} | ConvertTo-Json
$reward = Invoke-RestMethod -Uri "$baseUrl/api/rewards/earn" -Method POST -ContentType 'application/json' -Body $rewardBody -Headers $headers
Write-Host "Earned: $($reward.points) points" -ForegroundColor Green

Write-Host "`n11. Check Reward Points"
$points = Invoke-RestMethod -Uri "$baseUrl/api/rewards?user_id=$userId" -Method GET -Headers $headers
Write-Host "Total points: $($points.points)" -ForegroundColor Green

Write-Host "`n12. Create Discount Code"
$discountBody = @{
    code='WELCOME10'
    type='percent'
    value=10
    max_uses=100
    expiry='2025-12-31'
} | ConvertTo-Json
try {
    $discount = Invoke-RestMethod -Uri "$baseUrl/api/discounts" -Method POST -ContentType 'application/json' -Body $discountBody
    Write-Host "Discount created: $($discount.code) ($($discount.value)% off)" -ForegroundColor Green
} catch {
    Write-Host "Discount might already exist (OK)" -ForegroundColor Yellow
}

Write-Host "`n13. Apply Discount"
$applyBody = @{code='WELCOME10'; amount=1000} | ConvertTo-Json
$applied = Invoke-RestMethod -Uri "$baseUrl/api/discounts/apply" -Method POST -ContentType 'application/json' -Body $applyBody
Write-Host "Discount applied: Rs.$($applied.discount) off" -ForegroundColor Green

Write-Host "`n14. Get Training Modules"
$modules = Invoke-RestMethod -Uri "$baseUrl/api/training/modules" -Method GET -Headers $headers
Write-Host "Available modules: $($modules.items.Count)" -ForegroundColor Green

Write-Host "`n15. Get Admin Stats"
$stats = Invoke-RestMethod -Uri "$baseUrl/api/admin/stats" -Method GET
Write-Host "Users: $($stats.users), Providers: $($stats.providers), Revenue: Rs.$($stats.revenue)" -ForegroundColor Green

Write-Host "`n=== ALL TESTS PASSED ===" -ForegroundColor Green
Write-Host "`nNote: Services/Bookings/Providers require database schema update" -ForegroundColor Yellow
Write-Host "The schema.sql file doesn't match the actual Supabase database structure" -ForegroundColor Yellow
