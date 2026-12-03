<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Berita Acara Alih Media</title>
    <style>
        @page { margin: 18mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 10pt; line-height: 1.5; }
        h3, h4 { text-align: center; margin: 3px 0; }
        .nomor { text-align: center; margin-bottom: 18px; }
        table { width: 100%; border-collapse: collapse; margin: 12px 0; }
        th, td { border: 1px solid #333; padding: 4px 6px; font-size: 8pt; vertical-align: top; }
        th { background: #eee; text-align: center; }
        .text-center { text-align: center; }
        .signature { width: 100%; margin-top: 40px; }
        .signature td { border: 0; text-align: center; padding-top: 8px; }
        .space { height: 60px; }
    </style>
</head>
<body>
    <h3>KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK</h3>
    <h4>BERITA ACARA ALIH MEDIA ARSIP</h4>
    <p class="nomor">Nomor: {{ $digitization->nomor_register }}</p>

    <p>
        Pada hari ini, tanggal
        {{ ($digitization->tgl_selesai ?? $digitization->created_at)->translatedFormat('d F Y') }},
        bertempat di Kantor Kementerian Agama Kabupaten Lebak, telah dilaksanakan alih media arsip
        sebagaimana tercantum dalam daftar di bawah ini.
    </p>

    <table>
        <thead>
            <tr>
                <th style="width: 4%;">No</th>
                <th>Nomor Arsip</th>
                <th>Uraian Informasi Arsip</th>
                <th>Kode Klasifikasi</th>
                <th>Tahun</th>
                <th>Jumlah</th>
                <th>Unit Pengolah</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <td class="text-center">1</td>
                <td>{{ $digitization->archive?->nomor_arsip ?? '-' }}</td>
                <td>{{ $digitization->archive?->judul_arsip ?? '-' }}</td>
                <td>{{ $digitization->archive?->kode_klasifikasi ?? '-' }}</td>
                <td class="text-center">{{ $digitization->archive?->tahun ?? '-' }}</td>
                <td class="text-center">{{ $digitization->jumlah_berkas }} {{ $digitization->satuan }}</td>
                <td>{{ $digitization->archive?->unit?->nama_unit ?? $digitization->archive?->kode_unit ?? '-' }}</td>
            </tr>
        </tbody>
    </table>

    <table>
        <tbody>
            <tr>
                <td style="width: 35%;">Jenis Alih Media</td>
                <td>{{ $digitization->jenis_alih_media?->label() ?? '-' }}</td>
            </tr>
            <tr>
                <td>Media Asal</td>
                <td>{{ $digitization->media_asal ?: '-' }}</td>
            </tr>
            <tr>
                <td>Media Hasil</td>
                <td>{{ $digitization->media_hasil ?: '-' }}</td>
            </tr>
            <tr>
                <td>Resolusi</td>
                <td>{{ $digitization->resolusi ?: '-' }}</td>
            </tr>
            <tr>
                <td>Jumlah Media</td>
                <td>{{ $digitization->jumlah_media ?: '-' }} {{ $digitization->satuan }}</td>
            </tr>
            <tr>
                <td>Lokasi Hasil</td>
                <td>{{ $digitization->lokasi_hasil ?: '-' }}</td>
            </tr>
            <tr>
                <td>Dasar Hukum</td>
                <td>{{ $digitization->dasar_hukum ?: '-' }}</td>
            </tr>
            <tr>
                <td>Ketua Tim</td>
                <td>{{ $digitization->ketua_tim ?: '-' }}</td>
            </tr>
        </tbody>
    </table>

    <p>Demikian berita acara ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>

    <table class="signature">
        <tr>
            <td>Pelaksana,</td>
            <td>Mengetahui,</td>
        </tr>
        <tr>
            <td class="space"></td>
            <td class="space"></td>
        </tr>
        <tr>
            <td>{{ $digitization->creator?->name ?? '.........................' }}</td>
            <td>{{ $digitization->verifier?->name ?? '.........................' }}</td>
        </tr>
    </table>
</body>
</html>
