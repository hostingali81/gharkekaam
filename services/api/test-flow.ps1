# Test Complete Booking Flow
$baseUrl = "http://localhost:4000"

Write-Host "`n=== STEP 1: Create City ===" -ForegroundColor Cyan
$cityBody = @{name='Delhi'} | ConvertTo-Json
$cityResponse = Invoke-RestMethod -Uri "$baseUrl/api/cities" -Method POST -ContentType 'application/json' -Body $cityBody
$cityId = $cityResponse.id
Write-Host "Created City: $($cityResponse.name) (ID: $cityId)"

Write-Host "`n=== STEP 2: Create Service ===" -ForegroundColor Cyan
$serviceBody = @{
    category='Plumbing'
    sub_service='Pipe Repair'
    base_price=500
    travel_charge=100
    min_radius_km=0
    max_radius_km=20
} | ConvertTo-Json
$serviceResponse = Invoke-RestMethod -Uri "$baseUrl/api/services" -Method POST -ContentType 'application/json' -Body $serviceBody
$serviceId = $serviceResponse.id
Write-Host "Created Service: $($serviceResponse.category) - $($serviceResponse.sub_service) (ID: $serviceId)"

Write-Host "`n=== STEP 3: Create User ===" -ForegroundColor Cyan
$userBody = @{phone='9876543210'; name='John Doe'} | ConvertTo-Json
$userResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -ContentType 'application/json' -Body $userBody
$userId = $userResponse.user.id
$userToken = $userResponse.token
Write-Host "Created User: $($userResponse.user.name) (ID: $userId)"

Write-Host "`n=== STEP 4: Create Provider ===" -ForegroundColor Cyan
$providerBody = @{
    phone='9123456789'
    name='Expert Plumber'
    skills=@('plumbing','pipe-repair')
    city_id=$cityId
    radius_km=15
} | ConvertTo-Json
$providerResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/provider/login" -Method POST -ContentType 'application/json' -Body $providerBody
$providerId = $providerResponse.provider.id
$providerToken = $providerResponse.token
Write-Host "Created Provider: $($providerResponse.provider.name) (ID: $providerId)"

Write-Host "`n=== STEP 5: Create Booking ===" -ForegroundColor Cyan
$bookingBody = @{
    user_id=$userId
    service_id=$serviceId
    city_id=$cityId
    user_quote=600
    scheduled_at='2025-11-05T10:00:00Z'
} | ConvertTo-Json
$headers = @{Authorization="Bearer $userToken"}
$bookingResponse = Invoke-RestMethod -Uri "$baseUrl/api/bookings" -Method POST -ContentType 'application/json' -Body $bookingBody -Headers $headers
$bookingId = $bookingResponse.id
Write-Host "Created Booking (ID: $bookingId, Status: $($bookingResponse.status))"

Write-Host "`n=== STEP 6: Provider Submits Quote ===" -ForegroundColor Cyan
$quoteBody = @{
    provider_id=$providerId
    provider_quote=650
    base_amount=500
    travel_charge=100
    rental_charge=50
} | ConvertTo-Json
$headers = @{Authorization="Bearer $providerToken"}
$quoteResponse = Invoke-RestMethod -Uri "$baseUrl/api/bookings/$bookingId/quote" -Method POST -ContentType 'application/json' -Body $quoteBody -Headers $headers
Write-Host "Quote Submitted: Rs.$($quoteResponse.provider_quote) (Status: $($quoteResponse.status))"

Write-Host "`n=== STEP 7: User Confirms Booking ===" -ForegroundColor Cyan
$confirmBody = @{status='confirmed'; agreed_amount=650} | ConvertTo-Json
$headers = @{Authorization="Bearer $userToken"}
$confirmResponse = Invoke-RestMethod -Uri "$baseUrl/api/bookings/$bookingId/status" -Method POST -ContentType 'application/json' -Body $confirmBody -Headers $headers
Write-Host "Booking Confirmed (Status: $($confirmResponse.status), Amount: Rs.$($confirmResponse.agreed_amount))"

Write-Host "`n=== STEP 8: Start Work (In Progress) ===" -ForegroundColor Cyan
$progressBody = @{status='in_progress'} | ConvertTo-Json
$headers = @{Authorization="Bearer $providerToken"}
$progressResponse = Invoke-RestMethod -Uri "$baseUrl/api/bookings/$bookingId/status" -Method POST -ContentType 'application/json' -Body $progressBody -Headers $headers
Write-Host "Work Started (Status: $($progressResponse.status), Started At: $($progressResponse.started_at))"

Write-Host "`n=== STEP 9: Send Chat Message ===" -ForegroundColor Cyan
$chatBody = @{
    sender_id=$userId
    sender_role='user'
    message='How long will it take?'
} | ConvertTo-Json
$headers = @{Authorization="Bearer $userToken"}
$chatResponse = Invoke-RestMethod -Uri "$baseUrl/api/chats/$bookingId" -Method POST -ContentType 'application/json' -Body $chatBody -Headers $headers
Write-Host "Chat Message Sent: $($chatResponse.message)"

Write-Host "`n=== STEP 10: Complete Booking ===" -ForegroundColor Cyan
$completeBody = @{status='completed'; total_amount=650} | ConvertTo-Json
$headers = @{Authorization="Bearer $providerToken"}
$completeResponse = Invoke-RestMethod -Uri "$baseUrl/api/bookings/$bookingId/status" -Method POST -ContentType 'application/json' -Body $completeBody -Headers $headers
Write-Host "Booking Completed (Status: $($completeResponse.status), Total: Rs.$($completeResponse.total_amount))"

Write-Host "`n=== STEP 11: User Adds Rating ===" -ForegroundColor Cyan
$ratingBody = @{
    score=5
    text='Excellent service! Very professional.'
} | ConvertTo-Json
$headers = @{Authorization="Bearer $userToken"}
$ratingResponse = Invoke-RestMethod -Uri "$baseUrl/api/ratings/$bookingId" -Method POST -ContentType 'application/json' -Body $ratingBody -Headers $headers
Write-Host "Rating Added: $($ratingResponse.score) stars - $($ratingResponse.text)"

Write-Host "`n=== STEP 12: Earn Reward Points ===" -ForegroundColor Cyan
$rewardBody = @{
    user_id=$userId
    points=65
    booking_id=$bookingId
    expiry='2026-11-04'
} | ConvertTo-Json
$headers = @{Authorization="Bearer $userToken"}
$rewardResponse = Invoke-RestMethod -Uri "$baseUrl/api/rewards/earn" -Method POST -ContentType 'application/json' -Body $rewardBody -Headers $headers
Write-Host "Reward Points Earned: $($rewardResponse.points) points"

Write-Host "`n=== STEP 13: Check Reward Balance ===" -ForegroundColor Cyan
$headers = @{Authorization="Bearer $userToken"}
$balanceResponse = Invoke-RestMethod -Uri "$baseUrl/api/rewards?user_id=$userId" -Method GET -Headers $headers
Write-Host "Total Reward Points: $($balanceResponse.points)"

Write-Host "`n=== STEP 14: Add Wallet Cashback ===" -ForegroundColor Cyan
$walletBody = @{
    user_id=$userId
    amount=50
    type='cashback'
    booking_id=$bookingId
} | ConvertTo-Json
$headers = @{Authorization="Bearer $userToken"}
$walletResponse = Invoke-RestMethod -Uri "$baseUrl/api/wallet/transactions" -Method POST -ContentType 'application/json' -Body $walletBody -Headers $headers
Write-Host "Cashback Added: Rs.$($walletResponse.amount)"

Write-Host "`n=== STEP 15: Check Wallet Balance ===" -ForegroundColor Cyan
$headers = @{Authorization="Bearer $userToken"}
$walletBalanceResponse = Invoke-RestMethod -Uri "$baseUrl/api/wallet/balance?user_id=$userId" -Method GET -Headers $headers
Write-Host "Wallet Balance: Rs.$($walletBalanceResponse.balance)"

Write-Host "`n=== STEP 16: Get Provider Ratings ===" -ForegroundColor Cyan
$headers = @{Authorization="Bearer $providerToken"}
$ratingsResponse = Invoke-RestMethod -Uri "$baseUrl/api/ratings?provider_id=$providerId" -Method GET -Headers $headers
Write-Host "Provider has $($ratingsResponse.items.Count) rating(s)"

Write-Host "`n=== STEP 17: Get Chat History ===" -ForegroundColor Cyan
$headers = @{Authorization="Bearer $userToken"}
$chatHistoryResponse = Invoke-RestMethod -Uri "$baseUrl/api/chats/$bookingId" -Method GET -Headers $headers
Write-Host "Chat has $($chatHistoryResponse.items.Count) message(s)"

Write-Host "`n=== STEP 18: Get Admin Stats ===" -ForegroundColor Cyan
$statsResponse = Invoke-RestMethod -Uri "$baseUrl/api/admin/stats" -Method GET
Write-Host "Admin Stats:"
Write-Host "  Users: $($statsResponse.users)"
Write-Host "  Providers: $($statsResponse.providers)"
Write-Host "  Revenue: Rs.$($statsResponse.revenue)"

Write-Host "`n=== TEST COMPLETE ===" -ForegroundColor Green
Write-Host "All steps executed successfully!" -ForegroundColor Green
Write-Host "`nTest Data IDs:"
Write-Host "  City ID: $cityId"
Write-Host "  Service ID: $serviceId"
Write-Host "  User ID: $userId"
Write-Host "  Provider ID: $providerId"
Write-Host "  Booking ID: $bookingId"
