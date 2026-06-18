<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daftar Arsip Terjaga</title>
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
    <h2>DAFTAR ARSIP TERJAGA</h2>
    <h4>Kementerian Agama Republik Indonesia</h4>
    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>Kategori</th>
                <th>Unit Pengolah</th>
                <th>Nomor Register</th>
                <th>Judul Arsip</th>
                <th>Status</th>
                <th>Tgl Identifikasi</th>
                <th>Tgl Pemberkasan</th>
                <th>Tgl Pelaporan</th>
                <th>Tgl Penyerahan</th>
                <th>No BA Penyerahan</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($archives as $i => $a)
            <tr>
                <td class="text-center">{{ $i + 1 }}</td>
                <td>{{ $a->kategori?->label() ?? '-' }}</td>
                <td>{{ $a->unit_pengolah }}</td>
                <td>{{ $a->nomor_register }}</td>
                <td>{{ $a->archive?->judul_arsip ?? '-' }}</td>
                <td class="text-center">{{ $a->status?->label() ?? '-' }}</td>
                <td>{{ $a->tgl_identifikasi ?: '-' }}</td>
                <td>{{ $a->tgl_pemberkasan ?: '-' }}</td>
                <td>{{ $a->tgl_pelaporan ?: '-' }}</td>
                <td>{{ $a->tgl_penyerahan ?: '-' }}</td>
                <td>{{ $a->nomor_ba_penyerahan ?: '-' }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
