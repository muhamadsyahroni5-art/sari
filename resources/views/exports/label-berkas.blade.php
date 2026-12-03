<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Label Berkas {{ $berkas->nomor_berkas }}</title>
    <style>
        @page { margin: 15mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 10pt; color: #111; }
        .label { width: 120mm; border: 2px solid #111; padding: 6mm; }
        .label-title { text-align: center; font-size: 9pt; font-weight: bold; letter-spacing: 1px; border-bottom: 1px solid #111; padding-bottom: 2mm; margin-bottom: 3mm; }
        .nama { font-size: 13pt; font-weight: bold; margin-bottom: 3mm; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 1mm 0; vertical-align: top; }
        td.key { width: 38mm; color: #444; }
        td.sep { width: 3mm; }
    </style>
</head>
<body>
    <div class="label">
        <div class="label-title">LABEL BERKAS ARSIP</div>
        <div class="nama">{{ $berkas->nama_berkas }}</div>
        <table>
            <tr>
                <td class="key">Unit Pengolah</td>
                <td class="sep">:</td>
                <td>{{ $berkas->unit?->nama_unit ?? $berkas->kode_unit }}</td>
            </tr>
            <tr>
                <td class="key">Tahun</td>
                <td class="sep">:</td>
                <td>{{ $berkas->tahun }}</td>
            </tr>
            <tr>
                <td class="key">Klasifikasi</td>
                <td class="sep">:</td>
                <td>{{ $berkas->classification?->nama_klasifikasi ?? $berkas->kode_klasifikasi }}</td>
            </tr>
            <tr>
                <td class="key">Nomor Berkas</td>
                <td class="sep">:</td>
                <td>{{ $berkas->nomor_berkas }}</td>
            </tr>
            <tr>
                <td class="key">Nomor Boks</td>
                <td class="sep">:</td>
                <td>{{ $berkas->nomor_boks ?? '-' }}</td>
            </tr>
            <tr>
                <td class="key">Lokasi Simpan</td>
                <td class="sep">:</td>
                <td>{{ $berkas->storageLocation?->display_name ?? '-' }}</td>
            </tr>
        </table>
    </div>
</body>
</html>
