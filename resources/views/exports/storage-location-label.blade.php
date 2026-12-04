<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Label Boks - {{ $location->kode_boks ?: $location->id }}</title>
    <style>
        @page { margin: 6mm; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 9pt;
            color: #000;
            line-height: 1.4;
        }

        .kop {
            text-align: center;
            padding-bottom: 3px;
            border-bottom: 2px solid #000;
        }
        .kop .instansi {
            font-size: 9pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .kop .logo {
            height: 52px;
            margin-bottom: 2px;
        }
        .kop .arsip {
            font-size: 16pt;
            font-weight: 700;
            letter-spacing: 4px;
            line-height: 1.1;
        }

        table.info {
            width: 100%;
            border-collapse: collapse;
            margin-top: 4px;
        }
        table.info td {
            padding: 2px 4px;
            vertical-align: top;
        }
        table.info td.label {
            width: 32%;
            font-weight: 700;
        }
        table.info td.sep {
            width: 3%;
            text-align: center;
        }
        table.info td.value {
            width: 65%;
        }

        table.berkas {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
            font-size: 8pt;
        }
        table.berkas th, table.berkas td {
            border: 1px solid #000;
            padding: 2px 4px;
            text-align: left;
        }
    </style>
</head>
<body>

    <div class="kop">
        @php
            $logoPath = public_path('logo-kemenag1.png');
            $logo = file_exists($logoPath) ? 'data:image/png;base64,'.base64_encode(file_get_contents($logoPath)) : null;
        @endphp
        @if ($logo)
            <img src="{{ $logo }}" class="logo" alt="Kemenag">
        @endif
        <div class="arsip">ARSIP</div>
        <div class="instansi">Kantor Kementerian Agama Kabupaten Lebak</div>
    </div>

    <table class="info">
        <tr>
            <td class="label">Kode Boks</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->kode_boks ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Lokasi Simpan</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->display_name ?: '-' }}</td>
        </tr>
        <tr>
            <td class="label">Jumlah Berkas</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->berkas->count() }}</td>
        </tr>
        <tr>
            <td class="label">Keterangan</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->keterangan ?? '-' }}</td>
        </tr>
    </table>

    <table class="berkas">
        <thead>
            <tr>
                <th>Nomor Berkas</th>
                <th>Nama Berkas</th>
                <th>Klasifikasi</th>
                <th>Tahun</th>
                <th>Map</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($location->berkas as $berkas)
                <tr>
                    <td>{{ $berkas->nomor_berkas }}</td>
                    <td>{{ $berkas->nama_berkas }}</td>
                    <td>{{ $berkas->kode_klasifikasi }}</td>
                    <td>{{ $berkas->tahun }}</td>
                    <td>{{ $berkas->nomor_map ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="5">Belum ada berkas di boks ini.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

</body>
</html>
