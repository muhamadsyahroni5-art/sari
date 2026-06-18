<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daftar Arsip Vital</title>
    <style>
        body { font-family: sans-serif; font-size: 10pt; }
        h2, h4 { text-align: center; margin: 5px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 15px; }
        th, td { border: 1px solid #333; padding: 4px 6px; text-align: left; font-size: 8pt; }
        th { background: #eee; font-weight: bold; text-align: center; }
        .text-center { text-align: center; }
    </style>
</head>
<body>
    <h2>DAFTAR ARSIP VITAL</h2>
    <h4>Kementerian Agama Republik Indonesia</h4>
    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Unit Pengolah</th>
                <th>Nomor</th>
                <th>Jenis / Item Series</th>
                <th>Media Simpan</th>
                <th>Volume</th>
                <th>Periode / Kurun Waktu</th>
                <th>Jangka Simpan</th>
                <th>Status Hukum</th>
                <th>Lokasi Simpan</th>
                <th>Sarana Simpan</th>
                <th>Metode Perlindungan</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($registers as $i => $r)
            <tr>
                <td class="text-center">{{ $i + 1 }}</td>
                <td>{{ $r->unit_pengolah }}</td>
                <td class="text-center">{{ $r->nomor_urut }}</td>
                <td>{{ $r->jenis_item_series }}</td>
                <td>{{ $r->media_simpan }}</td>
                <td>{{ $r->volume }}</td>
                <td>{{ $r->kurun_waktu_awal ?: '-' }} - {{ $r->kurun_waktu_akhir ?: '-' }}</td>
                <td>{{ $r->jangka_simpan ?: '-' }}</td>
                <td>{{ $r->status_hukum ?: '-' }}</td>
                <td>{{ $r->lokasi_fisik_register ?: '-' }}</td>
                <td>{{ $r->sarana_simpan ?: '-' }}</td>
                <td>{{ implode(', ', $r->metode_pelindungan ?? []) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
