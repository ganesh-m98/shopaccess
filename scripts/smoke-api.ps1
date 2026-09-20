$ErrorActionPreference = 'Stop'
$base = 'http://localhost:8788/api'
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession

function Show($label, $block) {
    try { & $block } catch {
        $code = $_.Exception.Response.StatusCode.value__
        Write-Host "$label -> HTTP $code $($_.ErrorDetails.Message)"
    }
}

Show 'wrong password' {
    Invoke-WebRequest "$base/auth/session" -Method POST -Body '{"username":"admin","password":"nope"}' -ContentType 'application/json' -WebSession $session -UseBasicParsing | Out-Null
    Write-Host 'wrong password -> ACCEPTED (BUG)'
}

$r = Invoke-WebRequest "$base/auth/session" -Method POST -Body '{"username":"admin","password":"admin123"}' -ContentType 'application/json' -WebSession $session -UseBasicParsing
Write-Host "login -> HTTP $($r.StatusCode)"

$r = Invoke-WebRequest "$base/auth/session" -WebSession $session -UseBasicParsing
Write-Host "session check -> $($r.Content)"

# Import two products as the admin.
$products = @(
    @{ id = 'test-rice'; name = 'Test Rice'; categoryId = 'rice-grains'; tags = @('arisi')
       variants = @(@{ id = 'v1'; label = '1 kg'; price = 300; mrp = 320; stock = 10 })
       isAvailable = $true },
    @{ id = 'test-oil'; name = 'Test Oil'; categoryId = 'oils-ghee'; tags = @()
       variants = @(@{ id = 'v1'; label = '1 L'; price = 250; mrp = 250; stock = 10 })
       isAvailable = $true }
) | ConvertTo-Json -Depth 6

$r = Invoke-WebRequest "$base/products" -Method POST -Body $products -ContentType 'application/json' -WebSession $session -UseBasicParsing
Write-Host "import products -> HTTP $($r.StatusCode) $($r.Content)"

$r = Invoke-WebRequest "$base/products" -UseBasicParsing
Write-Host "public products -> $((($r.Content) | ConvertFrom-Json).Count) rows"

# Anonymous order with a deliberately tampered quantity/price expectation.
$order = @{
    items = @(@{ productId = 'test-rice'; variantId = 'v1'; qty = 2 })
    customer = @{ name = 'Test Buyer'; phone = '9876543210'; address = '1 Main St'; pincode = '636453' }
    slot = 'Today 9 AM - 12 PM'
    paymentMethod = 'COD'
    itemTotal = 1; deliveryFee = 0; grandTotal = 1
} | ConvertTo-Json -Depth 6

$r = Invoke-WebRequest "$base/orders" -Method POST -Body $order -ContentType 'application/json' -UseBasicParsing
$placed = $r.Content | ConvertFrom-Json
Write-Host "place order -> HTTP $($r.StatusCode) id=$($placed.id) itemTotal=$($placed.itemTotal) delivery=$($placed.deliveryFee) total=$($placed.grandTotal)"

Show 'below minimum order' {
    $small = @{
        items = @(@{ productId = 'test-oil'; variantId = 'v1'; qty = 1 })
        customer = @{ name = 'Test'; phone = '9876543210'; address = '1 Main St'; pincode = '636453' }
        slot = 'Today'; paymentMethod = 'COD'
    } | ConvertTo-Json -Depth 6
    Invoke-WebRequest "$base/orders" -Method POST -Body $small -ContentType 'application/json' -UseBasicParsing | Out-Null
    Write-Host 'below minimum -> ACCEPTED (BUG)'
}

Show 'wrong pincode' {
    $bad = @{
        items = @(@{ productId = 'test-rice'; variantId = 'v1'; qty = 2 })
        customer = @{ name = 'Test'; phone = '9876543210'; address = '1 Main St'; pincode = '600001' }
        slot = 'Today'; paymentMethod = 'COD'
    } | ConvertTo-Json -Depth 6
    Invoke-WebRequest "$base/orders" -Method POST -Body $bad -ContentType 'application/json' -UseBasicParsing | Out-Null
    Write-Host 'wrong pincode -> ACCEPTED (BUG)'
}

$r = Invoke-WebRequest "$base/orders" -WebSession $session -UseBasicParsing
Write-Host "admin order list -> $((($r.Content) | ConvertFrom-Json).Count) order(s)"

$r = Invoke-WebRequest "$base/orders/$($placed.id)" -Method PATCH -Body '{"status":"packed"}' -ContentType 'application/json' -WebSession $session -UseBasicParsing
Write-Host "status update -> $((($r.Content) | ConvertFrom-Json).status)"

Invoke-WebRequest "$base/auth/session" -Method DELETE -WebSession $session -UseBasicParsing | Out-Null
$r = Invoke-WebRequest "$base/auth/session" -WebSession $session -UseBasicParsing
Write-Host "after logout -> $($r.Content)"
