<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daftar Isi Berkas</title>
    <style>
        @page { margin: 12mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 9pt; }
        h2, h4 { text-align: center; margin: 3px 0; }
        .header-info { font-size: 8pt; margin: 2px 0; }
        .header-info .label { display: inline-block; width: 160px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #333; padding: 3px 5px; text-align: left; font-size: 7.5pt; vertical-align: top; }
        th { background: #eee; font-weight: bold; text-align: center; }
        .text-center { text-align: center; }
    </style>
</head>
<body>
    <h2>KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK</h2>
    <h4>DAFTAR ISI BERKAS</h4>

    <p class="header-info">
        <span class="label">Nomor Berkas</span> : {{ $berkas->nomor_berkas }}<br>
        <span class="label">Nama Berkas</span> : {{ $berkas->nama_berkas }}<br>
        <span class="label">Kode Klasifikasi</span> : {{ $berkas->kode_klasifikasi }}<br>
        <span class="label">Unit Pengolah</span> : {{ $berkas->unit?->nama_unit ?? $berkas->kode_unit }}<br>
        <span class="label">Kurun Waktu</span> : {{ $berkas->tahun }}<br>
        <span class="label">Lokasi Simpan</span> : {{ $berkas->storageLocation?->display_name ?? '-' }}
        @if ($berkas->nomor_rak || $berkas->nomor_boks)
            (Rak {{ $berkas->nomor_rak ?? '-' }} / Boks {{ $berkas->nomor_boks ?? '-' }})
        @endif
    </p>

    <table>
        <thead>
            <tr>
                <th style="width: 3%;">No</th>
                <th>Kode Klasifikasi</th>
                <th>Nomor Berkas</th>
                <th>Nama Berkas</th>
                <th>Nomor Item</th>
                <th>Uraian Informasi Arsip</th>
                <th>Tahun</th>
                <th>Jumlah</th>
                <th>Klasifikasi Keamanan</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($berkas->items as $i => $item)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ $item->kode_klasifikasi }}</td>
                    <td>{{ $berkas->nomor_berkas }}</td>
                    <td>{{ $berkas->nama_berkas }}</td>
                    <td class="text-center">{{ $item->nomor_item ?? '-' }}</td>
                    <td>{{ $item->judul_arsip }}@if ($item->uraian)<br><span style="color:#555;">{{ $item->uraian }}</span>@endif</td>
                    <td class="text-center">{{ $item->tahun }}</td>
                    <td class="text-center">{{ $item->jumlah_berkas }} {{ $item->satuan }}</td>
                    <td>{{ $item->securityLevel?->nama_tingkat ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="9" class="text-center">Tidak ada isi berkas</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
