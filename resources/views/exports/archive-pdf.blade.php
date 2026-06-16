<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Kartu Arsip - {{ $archive->nomor_arsip }}</title>
    <style>
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 12pt; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
        .header h1 { font-size: 18pt; text-transform: uppercase; margin: 0; }
        .header p { font-size: 10pt; color: #666; margin: 5px 0 0; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        table th, table td { padding: 8px 10px; border: 1px solid #ddd; text-align: left; font-size: 10pt; }
        table th { background: #f5f5f5; width: 30%; font-weight: 600; }
        .section-title { font-size: 12pt; font-weight: 700; margin: 20px 0 10px; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
        .footer { text-align: center; font-size: 9pt; color: #999; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>Kartu Arsip</h1>
        <p>{{ $archive->nomor_arsip }}</p>
    </div>

    <table>
        <tr><th>Judul Arsip</th><td>{{ $archive->judul_arsip }}</td></tr>
        <tr><th>Nomor Arsip</th><td>{{ $archive->nomor_arsip }}</td></tr>
        <tr><th>Kode Klasifikasi</th><td>{{ $archive->kode_klasifikasi }} - {{ $archive->classification?->nama_klasifikasi ?? '-' }}</td></tr>
        <tr><th>Unit</th><td>{{ $archive->unit?->nama_unit ?? '-' }} ({{ $archive->kode_unit }})</td></tr>
        <tr><th>Tingkat Keamanan</th><td>{{ $archive->securityLevel?->nama_tingkat ?? '-' }}</td></tr>
        <tr><th>Status</th><td>{{ $archive->status->value }}</td></tr>
        <tr><th>Tahun</th><td>{{ $archive->tahun }}</td></tr>
        <tr><th>Lokasi Fisik</th><td>{{ $archive->lokasi_fisik ?? '-' }}</td></tr>
        <tr><th>Nomor Boks</th><td>{{ $archive->nomor_boks ?? '-' }}</td></tr>
        <tr><th>Nomor Rak</th><td>{{ $archive->nomor_rak ?? '-' }}</td></tr>
        <tr><th>Jumlah Berkas</th><td>{{ $archive->jumlah_berkas }}</td></tr>
        <tr><th>Dibuat Oleh</th><td>{{ $archive->creator?->name ?? '-' }}</td></tr>
        <tr><th>Tanggal Dibuat</th><td>{{ $archive->created_at }}</td></tr>
    </table>

    @if($archive->uraian)
        <div class="section-title">Uraian</div>
        <p>{{ $archive->uraian }}</p>
    @endif

    @if($archive->files->count() > 0)
        <div class="section-title">File Digital</div>
        <table>
            <thead>
                <tr><th>No</th><th>Nama File</th><th>Tipe</th><th>Ukuran</th></tr>
            </thead>
            <tbody>
                @foreach($archive->files as $i => $file)
                    <tr>
                        <td>{{ $i + 1 }}</td>
                        <td>{{ $file->original_name }}</td>
                        <td>{{ $file->mime_type }}</td>
                        <td>{{ round($file->file_size / 1024, 1) }} KB</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    @if($archive->tags->count() > 0)
        <div class="section-title">Tag</div>
        <p>{{ $archive->tags->pluck('nama_tag')->implode(', ') }}</p>
    @endif

    <div class="footer">
        Dicetak pada {{ now()->format('d/m/Y H:i:s') }} - Sistem Informasi Arsip Dinamis (SIADI)
    </div>
</body>
</html>
