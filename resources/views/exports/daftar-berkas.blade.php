<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Daftar Berkas Arsip</title>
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
    <h4>DAFTAR BERKAS ARSIP</h4>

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
                <th>Kode Klasifikasi</th>
                <th>Nomor Berkas</th>
                <th>Nama Berkas</th>
                <th>Kurun Waktu</th>
                <th>Akhir Retensi Aktif</th>
                <th>Jumlah</th>
                <th>Unit Pengolah</th>
                <th>Lokasi Simpan</th>
                <th>Klasifikasi Keamanan</th>
            </tr>
        </thead>
        <tbody>
            @forelse ($berkas as $i => $b)
                <tr>
                    <td class="text-center">{{ $i + 1 }}</td>
                    <td>{{ $b->kode_klasifikasi }}</td>
                    <td>{{ $b->nomor_berkas }}</td>
                    <td>{{ $b->nama_berkas }}</td>
                    <td class="text-center">{{ $b->tahun }}</td>
                    <td class="text-center">{{ $b->akhir_retensi_aktif ?? '-' }}</td>
                    <td class="text-center">{{ $b->jumlah_item }} item</td>
                    <td>{{ $b->unit?->nama_unit ?? $b->kode_unit }}</td>
                    <td>
                        {{ $b->storageLocation?->display_name ?? '-' }}
                        @if ($b->nomor_rak || $b->nomor_boks)
                            <br><span style="color:#555;">Rak {{ $b->nomor_rak ?? '-' }} / Boks {{ $b->nomor_boks ?? '-' }}</span>
                        @endif
                    </td>
                    <td>{{ $b->securityLevel?->nama_tingkat ?? '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="10" class="text-center">Tidak ada data</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
