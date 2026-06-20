<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Laporan {{ $label }}</title>
    <style>
        @page { margin: 25mm 20mm 20mm; }
        body {
            font-family: 'DejaVu Serif', 'DejaVu Sans', serif;
            font-size: 8pt;
            color: #000000;
            line-height: 1.6;
        }
        .kop {
            text-align: center;
            padding-bottom: 12px;
            margin-bottom: 20px;
        }
        .kop-institution {
            font-size: 12pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 0 0 2px;
        }
        .kop-title {
            font-size: 10pt;
            font-weight: 600;
            text-transform: uppercase;
            margin: 6px 0 2px;
        }
        .kop-address {
            font-size: 7pt;
            margin: 0;
            color: #333;
        }
        .meta {
            margin-bottom: 16px;
            font-size: 7.5pt;
        }
        .meta table { width: 100%; border-collapse: collapse; }
        .meta td { padding: 1px 4px; border: none; font-size: 7.5pt; vertical-align: top; }
        .meta-label { font-weight: 600; width: 100px; }
        .meta-sep { width: 12px; }
        table.data {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
            border: 1px solid #000;
        }
        table.data thead th {
            background: #000;
            color: #fff;
            font-weight: 600;
            padding: 5px 6px;
            border: 1px solid #000;
            text-align: left;
            font-size: 7pt;
            text-transform: uppercase;
        }
        table.data tbody td {
            padding: 4px 6px;
            border: 1px solid #666;
            font-size: 7pt;
            color: #000;
        }
        table.data tbody tr:nth-child(even) td {
            background: #f2f2f2;
        }
        .summary {
            text-align: right;
            font-size: 8pt;
            font-weight: 600;
            padding: 6px 0;
            border-top: 2px solid #000;
            margin-top: 4px;
        }
        .footer {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 6.5pt;
            color: #666;
            padding: 6px 0;
            border-top: 1px solid #999;
        }
        .empty {
            text-align: center;
            padding: 30px 20px;
            color: #666;
            border: 1px dashed #999;
            font-size: 9pt;
        }
        .page-number:before { content: "Hal. " counter(page); }
    </style>
</head>
<body>
    <div class="kop">
        <p class="kop-institution">{{ $sharedInstitutionName ?: $sharedAppName }}</p>
        <p class="kop-title">Laporan {{ $label }}</p>
        <p class="kop-address">{{ $sharedAppDescription }}</p>
    </div>

    <div class="meta">
        <table>
            <tr>
                <td class="meta-label">Jenis Laporan</td>
                <td class="meta-sep">:</td>
                <td>{{ $label }}</td>
                <td class="meta-label">Periode</td>
                <td class="meta-sep">:</td>
                <td>{{ $filters['date_from'] ?: 'Semua' }} s.d {{ $filters['date_to'] ?: 'Semua' }}</td>
            </tr>
            <tr>
                <td class="meta-label">Tanggal Cetak</td>
                <td class="meta-sep">:</td>
                <td>{{ now()->format('d/m/Y H:i') }}</td>
                <td class="meta-label">Filter Status</td>
                <td class="meta-sep">:</td>
                <td>{{ $filters['status'] ? ucfirst($filters['status']) : 'Semua' }}</td>
            </tr>
            <tr>
                <td class="meta-label">Jumlah Data</td>
                <td class="meta-sep">:</td>
                <td>{{ count($data) }} record</td>
                <td colspan="3"></td>
            </tr>
        </table>
    </div>

    @if(count($data) > 0)
        <table class="data">
            <thead>
                <tr>
                    <th style="width:30px;text-align:center">No</th>
                    @foreach(array_keys($data[0]) as $header)
                        <th>{{ ucfirst(str_replace('_', ' ', $header)) }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @foreach($data as $idx => $row)
                    <tr>
                        <td style="text-align:center">{{ $idx + 1 }}</td>
                        @foreach($row as $cell)
                            <td>{{ $cell }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
        <div class="summary">Total: {{ count($data) }} record</div>
    @else
        <div class="empty">Tidak ada data untuk ditampilkan</div>
    @endif

    <table class="footer">
        <tr>
            <td style="text-align:left">{{ now()->format('d/m/Y H:i') }}</td>
            <td style="text-align:center">{{ $sharedInstitutionName ?: $sharedAppName }}</td>
            <td style="text-align:right" class="page-number"></td>
        </tr>
    </table>

    <script type="text/php">
        if (isset($pdf)) {
            $pdf->page_text(520, 820, "Hal. {PAGE_NUM} / {PAGE_COUNT}", null, 7, array(0, 0, 0));
        }
    </script>
</body>
</html>
