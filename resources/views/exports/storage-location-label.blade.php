<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Label Boks - {{ $location->nomor_berkas ?: $location->id }}</title>
    <style>
        @page { margin: 6mm; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 9pt;
            color: #000;
            line-height: 1.5;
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

    @php
        $lokasiSimpan = collect([$location->ruang, $location->rak, $location->map])->filter()->implode(' / ');
    @endphp

    <table class="info">
        <tr>
            <td class="label">Unit Pengolah</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->unit?->nama_unit ?? $location->kode_unit ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Tahun</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->tahun ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Indeks</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->indeks ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Klasifikasi</td>
            <td class="sep">:</td>
            <td class="value">
                {{ $location->kode_klasifikasi ?: '-' }}
                @if ($location->classification)
                    - {{ $location->classification->nama_klasifikasi }}
                @endif
            </td>
        </tr>
        <tr>
            <td class="label">Nomor Boks</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->box ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Nomor Berkas</td>
            <td class="sep">:</td>
            <td class="value">{{ $location->nomor_berkas ?? '-' }}</td>
        </tr>
        <tr>
            <td class="label">Lokasi Simpan</td>
            <td class="sep">:</td>
            <td class="value">{{ $lokasiSimpan ?: '-' }}</td>
        </tr>
    </table>

</body>
</html>
