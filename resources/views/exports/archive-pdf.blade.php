<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Kartu Arsip - {{ $archive->nomor_arsip }}</title>
    <style>
        @page { margin: 18mm 14mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 9pt; color: #222; line-height: 1.6; }

        .header { text-align: center; margin-bottom: 14px; border-bottom: 1.5px solid #333; padding-bottom: 10px; }
        .header h1 { font-size: 13pt; text-transform: uppercase; margin: 0; letter-spacing: 2.5px; color: #000; font-weight: 700; }
        .header .sub { font-size: 8pt; color: #666; margin-top: 3px; }

        .section-title { font-size: 8.5pt; font-weight: 700; margin: 14px 0 5px; padding: 4px 8px; background: #f0f0f0; color: #333; text-transform: uppercase; letter-spacing: 1px; border-bottom: 0.5px solid #ccc; }

        table.info { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
        table.info td { padding: 3px 8px; border: 0.5px solid #d5d5d5; font-size: 9pt; vertical-align: top; }
        table.info td.label { width: 26%; font-weight: 600; background: #f8f8f8; color: #444; }
        table.info td.value { width: 74%; }

        .full-text { margin: 0 0 10px; padding: 4px 8px; font-size: 9pt; line-height: 1.6; }

        table.files { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
        table.files th { padding: 4px 8px; border: 0.5px solid #d5d5d5; background: #f0f0f0; font-size: 8pt; font-weight: 700; text-align: left; color: #444; }
        table.files td { padding: 3px 8px; border: 0.5px solid #d5d5d5; font-size: 8pt; }

        .signature { margin-top: 28px; }
        .signature table { width: 100%; }
        .signature td { text-align: center; padding: 0 24px; font-size: 9pt; color: #444; }
        .signature .line { margin-top: 40px; font-size: 9pt; color: #222; }

        .footer { text-align: center; font-size: 7pt; color: #999; margin-top: 18px; border-top: 0.5px solid #ddd; padding-top: 6px; }
    </style>
</head>
<body>
    @php
        $statusLabels = [
            'draft' => 'Konsep',
            'verification' => 'Verifikasi',
            'active' => 'Aktif',
            'inactive' => 'Inaktif',
            'vital' => 'Vital',
            'permanent' => 'Permanen',
            'destroyed' => 'Musnah',
        ];
    @endphp
    <div class="header">
        <h1>Kartu Arsip</h1>
        <div class="sub">{{ $archive->nomor_arsip }}</div>
    </div>

    <div class="section-title">Identitas Arsip</div>
    <table class="info">
        <tr><td class="label">Judul Arsip</td><td class="value">{{ $archive->judul_arsip }}</td></tr>
        <tr><td class="label">Nomor Arsip</td><td class="value">{{ $archive->nomor_arsip }}</td></tr>
        <tr><td class="label">Kode Klasifikasi</td><td class="value">{{ $archive->kode_klasifikasi }}@if($archive->classification) — {{ $archive->classification->nama_klasifikasi }}@endif</td></tr>
        <tr><td class="label">Unit / Pengolah</td><td class="value">{{ $archive->unit?->nama_unit ?? '-' }}@if($archive->kode_unit) ({{ $archive->kode_unit }})@endif</td></tr>
        <tr><td class="label">Tingkat Keamanan</td><td class="value">{{ $archive->securityLevel?->nama_tingkat ?? '-' }}</td></tr>
        <tr><td class="label">Status</td><td class="value">{{ $statusLabels[$archive->status->value] ?? $archive->status->value }}</td></tr>
        <tr><td class="label">Tahun</td><td class="value">{{ $archive->tahun ?? '-' }}</td></tr>
    </table>

    <div class="section-title">Fisik &amp; Penyimpanan</div>
    <table class="info">
        <tr>
            <td class="label">Lokasi Penyimpanan</td>
            <td class="value">
                @if($archive->storageLocation)
                    {{ $archive->storageLocation->display_name }}
                @elseif($archive->lokasi_fisik)
                    {{ $archive->lokasi_fisik }}
                @else
                    -
                @endif
            </td>
        </tr>
        @if($archive->nomor_boks || $archive->nomor_rak)
        <tr>
            <td class="label">Boks / Rak</td>
            <td class="value">
                @if($archive->nomor_boks)Boks {{ $archive->nomor_boks }}@endif
                @if($archive->nomor_boks && $archive->nomor_rak) / @endif
                @if($archive->nomor_rak)Rak {{ $archive->nomor_rak }}@endif
            </td>
        </tr>
        @endif
        <tr><td class="label">Jumlah Berkas</td><td class="value">{{ $archive->jumlah_berkas }} {{ $archive->satuan ?? 'Berkas' }}</td></tr>
    </table>

    @if($archive->retentionSchedule)
    <div class="section-title">JRA — Jadwal Retensi Arsip</div>
    <table class="info">
        <tr><td class="label">Retensi Aktif</td><td class="value">{{ $archive->retentionSchedule->retensi_aktif_tahun }} tahun</td></tr>
        <tr><td class="label">Retensi Inaktif</td><td class="value">{{ $archive->retentionSchedule->retensi_inaktif_tahun }} tahun</td></tr>
        <tr><td class="label">Nasib Akhir</td><td class="value">{{ ucfirst($archive->retentionSchedule->nasib_akhir->value) }}</td></tr>
        @if($archive->retentionSchedule->dasar_pertimbangan)
        <tr><td class="label">Dasar Pertimbangan</td><td class="value" style="font-style:italic">{{ $archive->retentionSchedule->dasar_pertimbangan }}</td></tr>
        @endif
    </table>
    @endif

    <div class="section-title">Audit</div>
    <table class="info">
        <tr><td class="label">Dibuat Oleh</td><td class="value">{{ $archive->creator?->name ?? '-' }}</td></tr>
        <tr><td class="label">Tanggal Dibuat</td><td class="value">{{ \Carbon\Carbon::parse($archive->created_at)->format('d/m/Y H:i') }}</td></tr>
        @if($archive->verified_by)
        <tr><td class="label">Diverifikasi Oleh</td><td class="value">{{ $archive->verifier?->name ?? '-' }}</td></tr>
        @endif
    </table>

    @if($archive->uraian)
    <div class="section-title">Uraian</div>
    <div class="full-text">{{ $archive->uraian }}</div>
    @endif

    @if($archive->keterangan)
    <div class="section-title">Keterangan</div>
    <div class="full-text">{{ $archive->keterangan }}</div>
    @endif

    @if($archive->tags->count() > 0)
    <div class="section-title">Tag</div>
    <div class="full-text">{{ $archive->tags->pluck('nama_tag')->implode(', ') }}</div>
    @endif

    @if($archive->files->count() > 0)
    <div class="section-title">File Digital</div>
    <table class="files">
        <thead>
            <tr><th style="width:7%">No</th><th style="width:51%">Nama File</th><th style="width:24%">Tipe</th><th style="width:18%">Ukuran</th></tr>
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

    <div class="signature">
        <table>
            <tr>
                <td>
                    <div>Petugas,</div>
                    <div class="line">{{ $archive->creator?->name ?? '_______________' }}</div>
                </td>
                <td>
                    <div>Mengetahui,</div>
                    <div class="line">_______________</div>
                </td>
            </tr>
        </table>
    </div>

    <div class="footer">
        Dicetak pada {{ now()->format('d/m/Y H:i') }} — {{ $sharedAppName }}
    </div>
</body>
</html>