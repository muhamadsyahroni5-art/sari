<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>{{ match ($status) { 'aktif' => 'Daftar Arsip Aktif', 'inaktif' => 'Daftar Arsip Inaktif', default => 'Daftar Arsip' } }}</title>
    <style>
        @page { margin: 12mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 9pt; }
        h2, h4 { text-align: center; margin: 3px 0; }
        .header-info { font-size: 8pt; margin: 2px 0; }
        .header-info .label { display: inline-block; width: 180px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #333; padding: 3px 5px; text-align: left; font-size: 7.5pt; vertical-align: top; }
        th { background: #eee; font-weight: bold; text-align: center; }
        .text-center { text-align: center; }
    </style>
</head>
<body>
    <h2>KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK</h2>
    <h4>{{ match ($status) { 'aktif' => 'DAFTAR ARSIP AKTIF', 'inaktif' => 'DAFTAR ARSIP INAKTIF', default => 'DAFTAR ARSIP' } }}</h4>

    @if ($unitName || $tahun)
        <p class="header-info">
            @if ($unitName)
                <span class="label">Unit Pengolah</span> : {{ $unitName }}<br>
            @endif
            @if ($tahun)
                <span class="label">Kurun Waktu</span> : {{ $tahun }}
            @endif
        </p>
    @endif

    <table>
        <thead>
            <tr>
                <th style="width: 3%;">No</th>
                @if ($status === 'inaktif')
                    <th>Pencipta Arsip</th>
                @endif
                <th>Unit Pengolah</th>
                <th>Nomor {{ $status === 'aktif' ? 'Berkas' : 'Arsip' }}</th>
                <th>Kode Klasifikasi</th>
                <th>Uraian Informasi {{ $status === 'aktif' ? 'Berkas' : 'Arsip' }}</th>
                <th>Kurun Waktu</th>
                <th>Jumlah</th>
                <th>Keterangan</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($archives as $i => $a)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    @if ($status === 'inaktif')
                        <td>{{ $a->unit?->nama_unit ?? $a->kode_unit ?? '-' }}</td>
                    @endif
                    <td>{{ $a->unit?->nama_unit ?? $a->kode_unit ?? '-' }}</td>
                    <td>{{ $a->nomor_arsip }}</td>
                    <td>{{ $a->kode_klasifikasi }}</td>
                    <td>{{ $a->judul_arsip }}@if ($a->uraian)<br><span style="color:#555;">{{ $a->uraian }}</span>@endif</td>
                    <td class="text-center">{{ $a->tahun }}</td>
                    <td class="text-center">{{ $a->jumlah_berkas }} {{ $a->satuan }}</td>
                    <td>{{ $a->keterangan ?: '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="{{ $status === 'aktif' ? 8 : 9 }}" class="text-center">Tidak ada data</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
