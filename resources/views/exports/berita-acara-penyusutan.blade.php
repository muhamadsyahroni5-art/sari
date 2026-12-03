<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ $disposal->jenis === 'musnah' ? 'Berita Acara Pemusnahan Arsip' : 'Berita Acara Serah Terima Arsip Statis' }}</title>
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
    <h4>{{ $disposal->jenis === 'musnah' ? 'BERITA ACARA PEMUSNAHAN ARSIP' : 'BERITA ACARA SERAH TERIMA ARSIP STATIS' }}</h4>
    <p class="nomor">Nomor: {{ $report->nomor_berita_acara }}</p>

    <p>
        Pada hari ini, tanggal
        {{ \Carbon\Carbon::parse($disposal->jenis === 'musnah' ? $report->tanggal_musnah : $report->tanggal_serah)->translatedFormat('d F Y') }},
        bertempat di Kantor Kementerian Agama Kabupaten Lebak, telah dilaksanakan
        {{ $disposal->jenis === 'musnah' ? 'pemusnahan' : 'serah terima' }} arsip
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
                <td>{{ $disposal->archive?->nomor_arsip ?? '-' }}</td>
                <td>{{ $disposal->archive?->judul_arsip ?? '-' }}</td>
                <td>{{ $disposal->archive?->kode_klasifikasi ?? '-' }}</td>
                <td class="text-center">{{ $disposal->archive?->tahun ?? '-' }}</td>
                <td class="text-center">{{ $disposal->archive?->jumlah_berkas ?? '-' }} {{ $disposal->archive?->satuan ?? '' }}</td>
                <td>{{ $disposal->archive?->unit?->nama_unit ?? $disposal->archive?->kode_unit ?? '-' }}</td>
            </tr>
        </tbody>
    </table>

    @if ($disposal->jenis === 'musnah')
        <p>Cara pemusnahan: {{ $report->cara_musnah ?: '-' }}.</p>
    @else
        <p>Arsip diserahkan kepada: {{ $report->lembaga_tujuan ?: '-' }}.</p>
    @endif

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
            <td>{{ $report->executedBy?->name ?? '.........................' }}</td>
            <td>{{ $disposal->creator?->name ?? '.........................' }}</td>
        </tr>
    </table>
</body>
</html>
