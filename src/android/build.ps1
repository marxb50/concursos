param(
  [string]$SourceDirectory = (Join-Path $PSScriptRoot 'www'),
  [string]$OutputApk = (Join-Path $PSScriptRoot 'Rota-Parnamirim.apk'),
  [string]$AndroidSdk = $env:ANDROID_HOME,
  [string]$JavaHome = $env:JAVA_HOME
)
$ErrorActionPreference = 'Stop'
$androidRoot = $PSScriptRoot
$sdk = if ($AndroidSdk) { $AndroidSdk } else { Join-Path $env:LOCALAPPDATA 'Android/Sdk' }
$studioJbr = Join-Path (Split-Path $sdk -Parent) 'Studio/android-studio/jbr'
$jdk = if ($JavaHome) { $JavaHome } elseif (Test-Path -LiteralPath $studioJbr) { $studioJbr } else { Join-Path $env:ProgramFiles 'Android/Android Studio/jbr' }
$env:JAVA_HOME = $jdk
$tools = Join-Path $sdk 'build-tools/36.0.0'
$platform = Join-Path $sdk 'platforms/android-36/android.jar'
foreach ($required in @($platform, "$tools/aapt2.exe", "$jdk/bin/javac.exe")) {
  if (!(Test-Path -LiteralPath $required)) { throw "Arquivo ausente em $required. Confira -AndroidSdk e -JavaHome." }
}
$web = $SourceDirectory
$keyDir = Join-Path $env:USERPROFILE '.android/rota-parnamirim'
$key = Join-Path $keyDir 'release.keystore'
$passwordFile = Join-Path $keyDir 'password.txt'
$work = Join-Path $androidRoot ('build/run-' + [guid]::NewGuid().ToString('N'))
$res = Join-Path $androidRoot 'nativo/res'
$src = Join-Path $androidRoot 'nativo/java/br/com/memoriaviva/parnamirim/MainActivity.java'
if (!(Test-Path -LiteralPath (Join-Path $web 'index.html'))) { throw 'Falta android/www/index.html.' }
foreach ($folder in @($work, (Join-Path $work 'generated'), (Join-Path $work 'classes'), (Join-Path $work 'dex'), (Join-Path $work 'bundle/assets'), $keyDir)) {
  New-Item -ItemType Directory -Force -Path $folder | Out-Null
}
if (!(Test-Path -LiteralPath $key)) {
  $bytes = New-Object byte[] 32
  [Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
  $password = [Convert]::ToHexString($bytes)
  [IO.File]::WriteAllText($passwordFile, $password, [Text.Encoding]::ASCII)
  & "$jdk/bin/keytool.exe" -genkeypair -keystore $key "-storepass:file" $passwordFile "-keypass:file" $passwordFile -alias rota -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Rota Parnamirim,O=Uso pessoal,C=BR'
  if ($LASTEXITCODE -ne 0) { throw 'Falha ao criar a assinatura.' }
}
if (!(Test-Path -LiteralPath $passwordFile)) { throw 'Arquivo de senha da assinatura ausente. Preserve a chave original para atualizar o aplicativo.' }
Copy-Item -Path (Join-Path $web '*') -Destination (Join-Path $work 'bundle/assets') -Recurse -Force
& "$tools/aapt2.exe" compile --dir $res -o "$work/resources.zip"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao compilar recursos.' }
& "$tools/aapt2.exe" link -I $platform --manifest "$androidRoot/nativo/AndroidManifest.xml" --java "$work/generated" --min-sdk-version 26 --target-sdk-version 36 --version-code 3 --version-name '1.2.0' -o "$work/unsigned.apk" "$work/resources.zip"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao empacotar recursos.' }
& "$jdk/bin/javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath $platform -d "$work/classes" $src "$work/generated/br/com/memoriaviva/parnamirim/R.java"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao compilar Java.' }
$classes = Get-ChildItem -LiteralPath "$work/classes" -Filter '*.class' -Recurse | ForEach-Object FullName
& "$tools/d8.bat" --min-api 26 --lib $platform --output "$work/dex" $classes
if ($LASTEXITCODE -ne 0) { throw 'Falha ao gerar DEX.' }
Copy-Item -LiteralPath "$work/dex/classes.dex" -Destination "$work/bundle/classes.dex"
Push-Location "$work/bundle"
try { & "$jdk/bin/jar.exe" uf "$work/unsigned.apk" classes.dex assets } finally { Pop-Location }
if ($LASTEXITCODE -ne 0) { throw 'Falha ao incluir conteúdo.' }
& "$tools/zipalign.exe" -f -p 4 "$work/unsigned.apk" "$work/aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao alinhar APK.' }
& "$tools/apksigner.bat" sign --ks $key --ks-key-alias rota --ks-pass "file:$passwordFile" --out $OutputApk "$work/aligned.apk"
if ($LASTEXITCODE -ne 0) { throw 'Falha ao assinar APK.' }
& "$tools/apksigner.bat" verify --verbose $OutputApk
if ($LASTEXITCODE -ne 0) { throw 'Falha ao verificar assinatura.' }
$digest = (Get-FileHash -LiteralPath $OutputApk -Algorithm SHA256).Hash.ToLowerInvariant()
Set-Content -LiteralPath ([IO.Path]::ChangeExtension($OutputApk, '.sha256')) -Value "$digest  $([IO.Path]::GetFileName($OutputApk))" -Encoding ascii
& "$tools/aapt.exe" dump badging $OutputApk | Select-Object -First 8
Write-Output "APK pronto em $OutputApk"
