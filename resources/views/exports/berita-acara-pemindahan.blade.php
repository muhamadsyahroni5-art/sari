<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Berita Acara Pemindahan Arsip Inaktif</title>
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
        .page-break { page-break-before: always; }
    </style>
</head>
<body>
    <h3>KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK</h3>
    <h4>BERITA ACARA PEMINDAHAN ARSIP INAKTIF</h4>
    <p class="nomor">Nomor: {{ $transfer->nomor_berita_acara }}</p>

    <p>
        Pada hari ini, tanggal
        {{ ($transfer->tanggal_pindah ?? $transfer->created_at)->translatedFormat('d F Y') }},
        kami yang bertanda tangan di bawah ini telah melaksanakan pemindahan arsip inaktif
        dari Unit Pengolah {{ $transfer->unit?->nama_unit ?? $transfer->kode_unit }}
        ke Unit Kearsipan.
    </p>

    <p>
        Lokasi simpan tujuan:
        <strong>{{ $transfer->destination?->display_name ?? '-' }}</strong>.
    </p>

    <p>
        Arsip yang dipindahkan sebagaimana tercantum dalam daftar terlampir sebanyak
        {{ $transfer->archives->count() }} arsip.
    </p>

    <p>Demikian berita acara ini dibuat dengan sebenarnya untuk dipergunakan sebagaimana mestinya.</p>

    <table class="signature">
        <tr>
            <td>Pihak Kesatu<br>Kepala Unit Pengolah</td>
            <td>Pihak Kedua<br>Ketua Unit Kearsipan</td>
        </tr>
        <tr>
            <td class="space"></td>
            <td class="space"></td>
        </tr>
        <tr>
            <td>{{ $transfer->creator?->name ?? '.........................' }}</td>
            <td>{{ $transfer->completer?->name ?? '.........................' }}</td>
        </tr>
    </table>

    <div class="page-break"></div>
    <h4>LAMPIRAN DAFTAR ARSIP YANG DIPINDAHKAN</h4>
    <p class="nomor">Nomor: {{ $transfer->nomor_berita_acara }}</p>

    <table>
        <thead>
            <tr>
                <th style="width: 4%;">No</th>
                <th>Nomor Arsip</th>
                <th>Uraian Informasi Arsip</th>
                <th>Kode Klasifikasi</th>
                <th>Kurun Waktu</th>
                <th>Jumlah</th>
                <th>Unit Pengolah</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($transfer->archives as $i => $archive)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ $archive->nomor_arsip }}</td>
                    <td>{{ $archive->judul_arsip }}</td>
                    <td>{{ $archive->kode_klasifikasi }}</td>
                    <td class="text-center">{{ $archive->tahun }}</td>
                    <td class="text-center">{{ $archive->jumlah_berkas }} {{ $archive->satuan }}</td>
                    <td>{{ $archive->unit?->nama_unit ?? $archive->kode_unit }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
