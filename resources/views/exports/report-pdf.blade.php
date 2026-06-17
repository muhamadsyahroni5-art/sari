<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan {{ ucfirst($type) }}</title>
    <style>
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 7pt; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { font-size: 11pt; text-transform: uppercase; margin: 0; }
        .header p { font-size: 7pt; color: #666; margin: 5px 0 0; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table th { background: #f5f5f5; font-weight: 600; padding: 4px 6px; border: 1px solid #ddd; text-align: left; font-size: 7pt; }
        table td { padding: 3px 6px; border: 1px solid #ddd; font-size: 7pt; }
        tr:nth-child(even) td { background: #fafafa; }
        .footer { text-align: center; font-size: 8pt; color: #999; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; }
        .empty { text-align: center; padding: 20px; color: #999; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Laporan {{ ucfirst($type) }}</h1>
        <p>Dicetak pada {{ now()->format('d/m/Y H:i:s') }}</p>
    </div>

    @if(count($data) > 0)
        <table>
            <thead>
                <tr>
                    @foreach(array_keys($data[0]) as $header)
                        <th>{{ ucfirst(str_replace('_', ' ', $header)) }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach($data as $row)
                    <tr>
                        @foreach($row as $cell)
                            <td>{{ $cell }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
        <p style="text-align:right;font-size:9pt;">Total: {{ count($data) }} record</p>
    @else
        <p class="empty">Tidak ada data untuk ditampilkan</p>
    @endif

    <div class="footer">
        {{ $sharedAppName }} — {{ $sharedAppDescription }}
    </div>
</body>
</html>
