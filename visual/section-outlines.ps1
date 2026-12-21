
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=Split-Path -Parent $MyInvocation.MyCommand.Path
$strings=Get-Content -LiteralPath (Join-Path $root 'section-texts.json') -Raw | ConvertFrom-Json
$result=@{}
foreach($weight in @('bold','medium')) {
  $collection=[System.Drawing.Text.PrivateFontCollection]::new()
  $file=if($weight -eq 'bold'){'SpaceGrotesk-Bold.ttf'}else{'SpaceGrotesk-Medium.ttf'}
  $collection.AddFontFile((Join-Path $root ('fonts\'+$file)))
  $family=$collection.Families[0]
  foreach($text in $strings.$weight) {
    $path=[System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddString($text,$family,0,100.0,[System.Drawing.PointF]::new(0,0),[System.Drawing.StringFormat]::GenericTypographic)
    $bounds=$path.GetBounds()
    $points=$path.PathPoints
    $types=$path.PathTypes
    $parts=[System.Collections.Generic.List[string]]::new()
    function Format-Point($point) {
      $x=($point.X-$bounds.X).ToString('0.##',[Globalization.CultureInfo]::InvariantCulture)
      $y=($point.Y-$bounds.Y).ToString('0.##',[Globalization.CultureInfo]::InvariantCulture)
      return "$x $y"
    }
    for($i=0;$i -lt $points.Length;$i++) {
      $kind=$types[$i] -band 7
      if($kind -eq 0) {$parts.Add('M'+(Format-Point $points[$i]))}
      elseif($kind -eq 1) {$parts.Add('L'+(Format-Point $points[$i]))}
      elseif($kind -eq 3) {
        $parts.Add('C'+(Format-Point $points[$i])+' '+(Format-Point $points[$i+1])+' '+(Format-Point $points[$i+2]))
        $i+=2
      } else {throw "Tipo de contorno desconhecido: $kind"}
      if(($types[$i] -band 128) -ne 0) {$parts.Add('Z')}
    }
    $result["$weight|$text"]=@{d=($parts -join '');width=[Math]::Round($bounds.Width,2);height=[Math]::Round($bounds.Height,2)}
    $path.Dispose()
  }
  $collection.Dispose()
}
[IO.File]::WriteAllText((Join-Path $root 'section-outlines.json'),($result | ConvertTo-Json -Depth 5 -Compress),[Text.UTF8Encoding]::new($false))
