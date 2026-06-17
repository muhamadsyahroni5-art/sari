<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Buku Agenda Surat Masuk</title>
<style>
    body { font-family: 'DejaVu Sans', sans-serif; font-size: 10pt; color: #333; }
    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
    .header h1 { font-size: 16pt; text-transform: uppercase; margin: 0; }
    .header p { font-size: 9pt; color: #666; margin: 5px 0 0; }
    table { width: 100%; border-collapse: collapse; font-size: 8pt; }
    table th { background: #f0f0f0; padding: 6px 4px; border: 1px solid #ddd; font-weight: 600; text-align: center; }
    table td { padding: 5px 4px; border: 1px solid #ddd; }
    .footer { text-align: center; font-size: 8pt; color: #999; margin-top: 20px; border-top: 1px solid #ddd; padding-top: 8px; }
</style>
</head>
<body>
    <div class="header">
        <h1>Buku Agenda Surat Masuk</h1>
        <p>Periode: {{ $dari ?? 'Awal' }} s.d. {{ $sampai ?? 'Akhir' }}</p>
    </div>
    <table>
        <thead>
            <tr>
                <th>No</th>
                <th>No. Agenda</th>
                <th>No. Surat</th>
                <th>Tgl Surat</th>
                <th>Tgl Diterima</th>
                <th>Pengirim</th>
                <th>Perihal</th>
                <th>Klasifikasi</th>
                <th>Unit Tujuan</th>
                <th>Sifat</th>
            </tr>
        </thead>
        <tbody>
            @forelse($letters as $i => $letter)
            <tr>
                <td style="text-align:center">{{ $i + 1 }}</td>
                <td>{{ $letter->nomor_agenda }}</td>
                <td>{{ $letter->nomor_surat }}</td>
                <td style="text-align:center">{{ $letter->tanggal_surat?->format('d/m/Y') }}</td>
                <td style="text-align:center">{{ $letter->tanggal_diterima?->format('d/m/Y') }}</td>
                <td>{{ $letter->pengirim }}</td>
                <td>{{ $letter->perihal }}</td>
                <td>{{ $letter->classification?->nama_klasifikasi ?? '-' }}</td>
                <td>{{ $letter->unitTujuan?->nama_unit ?? '-' }}</td>
                <td style="text-align:center">{{ $letter->sifat }}</td>
            </tr>
            @empty
            <tr><td colspan="10" style="text-align:center;color:#999">Tidak ada data</td></tr>
            @endforelse
        </tbody>
    </table>
    <div class="footer">Dicetak {{ now()->format('d/m/Y H:i:s') }} &mdash; {{ $sharedAppName }}</div>
</body>
</html>
