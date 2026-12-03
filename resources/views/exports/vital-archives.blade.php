<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daftar Arsip Vital</title>
    <style>
        body { font-family: sans-serif; font-size: 10pt; }
        h2, h4 { text-align: center; margin: 5px 0; }
        .header-info { font-size: 9pt; margin: 2px 0; }
        .header-info .label { display: inline-block; width: 230px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #333; padding: 4px 6px; text-align: left; font-size: 8pt; }
        th { background: #eee; font-weight: bold; text-align: center; }
        .text-center { text-align: center; }
    </style>
</head>
<body>
    <h2>DAFTAR ARSIP VITAL</h2>
    @if ($isUnitView)
        <p class="header-info"><span class="label">Nama SKPD</span> : Kantor Kementerian Agama Kabupaten Lebak</p>
        <p class="header-info"><span class="label">Unit Kerja/Unit Pengolah</span> : {{ $unitName }}</p>
    @else
        <h4 style="text-align:center; margin:5px 0;">Kantor Kementerian Agama Kabupaten Lebak</h4>
    @endif
    <table>
        <thead>
            @if ($isUnitView)
            <tr>
                <th>No</th>
                <th>Jenis/Series Arsip dan Uraian Item Series Arsip</th>
                <th>Media Simpan Rekam Arsip</th>
                <th>Media Simpan</th>
                <th>Volume</th>
                <th>Kurun Waktu</th>
                <th>Jangka Simpan</th>
                <th>Status Hukum</th>
                <th>Lokasi Simpan</th>
                <th>Metode Perlindungan</th>
                <th>Ket</th>
            </tr>
            @else
            <tr>
                <th>No</th>
                <th>Unit Kerja/Unit Pengolah</th>
                <th>Jenis/Series Arsip dan Uraian Item Series Arsip</th>
                <th>Media Simpan Rekam Arsip</th>
                <th>Media Simpan</th>
                <th>Volume</th>
                <th>Kurun Waktu</th>
                <th>Jangka Simpan</th>
                <th>Status Hukum</th>
                <th>Lokasi Simpan</th>
                <th>Metode Perlindungan</th>
            </tr>
            @endif
        </thead>
        <tbody>
            @foreach ($registers as $i => $r)
            <tr>
                <td class="text-center">{{ $i + 1 }}</td>
                @if ($isUnitView)
                <td>{{ $r->jenis_item_series }}</td>
                <td>{{ $r->media_simpan }}</td>
                <td>{{ $r->sarana_simpan ?: '-' }}</td>
                <td>{{ $r->volume }}</td>
                <td>{{ $r->kurun_waktu_awal ?: '-' }} - {{ $r->kurun_waktu_akhir ?: 'Sekarang' }}</td>
                <td>{{ $r->jangka_simpan ?: '-' }}</td>
                <td>{{ $r->status_hukum ?: '-' }}</td>
                <td>{{ $r->lokasi_fisik_register ?: '-' }}</td>
                <td>{{ $r->metode_pelindungan ? implode(', ', array_map(fn($v) => \App\Enums\VitalProtectionMethod::tryFrom($v)?->label() ?? $v, $r->metode_pelindungan)) : '-' }}</td>
                <td>{{ $r->catatan ?: '-' }}</td>
                @else
                <td>{{ $r->unit?->nama_unit ?? $r->unit_pengolah }}</td>
                <td>{{ $r->jenis_item_series }}</td>
                <td>{{ $r->media_simpan }}</td>
                <td>{{ $r->sarana_simpan ?: '-' }}</td>
                <td>{{ $r->volume }}</td>
                <td>{{ $r->kurun_waktu_awal ?: '-' }} - {{ $r->kurun_waktu_akhir ?: 'Sekarang' }}</td>
                <td>{{ $r->jangka_simpan ?: '-' }}</td>
                <td>{{ $r->status_hukum ?: '-' }}</td>
                <td>{{ $r->lokasi_fisik_register ?: '-' }}</td>
                <td>{{ $r->metode_pelindungan ? implode(', ', array_map(fn($v) => \App\Enums\VitalProtectionMethod::tryFrom($v)?->label() ?? $v, $r->metode_pelindungan)) : '-' }}</td>
                @endif
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
