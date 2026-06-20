<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Kartu Arsip - {{ $archive->nomor_arsip }}</title>
    <style>
        @page { margin: 8mm 8mm; }
        body {
            font-family: 'DejaVu Sans', sans-serif;
            font-size: 8pt;
            color: #1a1a1a;
            line-height: 1.4;
        }

        .kop {
            text-align: center;
            margin-bottom: 6px;
            padding-bottom: 6px;
            border-bottom: 2px solid #1a1a1a;
        }
        .kop .instansi {
            font-size: 10pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
            color: #000;
            margin: 0 0 2px 0;
        }
        .kop .sub {
            font-size: 7pt;
            color: #555;
            margin: 0;
        }
        .kop .title {
            font-size: 11pt;
            font-weight: 700;
            margin-top: 4px;
            padding-top: 4px;
            color: #000;
        }

        .header-arsip {
            margin: 8px 0;
            padding: 6px 8px;
            background: #f5f5f5;
            border-left: 3px solid #1a1a1a;
        }
        .header-arsip .nomor {
            font-size: 9pt;
            font-weight: 700;
            color: #000;
        }
        .header-arsip .judul {
            font-size: 10pt;
            font-weight: 700;
            color: #1a1a1a;
            margin-top: 2px;
        }

        .layout-dua {
            width: 100%;
            margin: 6px 0;
        }
        .layout-dua td {
            vertical-align: top;
        }
        .layout-dua .kiri {
            width: 70%;
            padding-right: 8px;
        }
        .layout-dua .kanan {
            width: 30%;
            text-align: center;
        }

        table.info {
            width: 100%;
            border-collapse: collapse;
        }
        table.info td {
            padding: 2px 4px;
            vertical-align: top;
            font-size: 7.5pt;
        }
        table.info td.label {
            width: 30%;
            font-weight: 600;
            color: #333;
            border-bottom: 0.5px solid #ddd;
        }
        table.info td.value {
            width: 70%;
            border-bottom: 0.5px solid #ddd;
        }

        .section-title {
            font-size: 8pt;
            font-weight: 700;
            color: #000;
            margin: 8px 0 3px 0;
            padding: 2px 0;
            border-bottom: 1px solid #1a1a1a;
            text-transform: uppercase;
        }

        table.files {
            width: 100%;
            border-collapse: collapse;
            margin: 3px 0;
            font-size: 7pt;
        }
        table.files th {
            padding: 2px 4px;
            border: 0.5px solid #999;
            background: #eee;
            font-weight: 700;
            text-align: left;
        }
        table.files td {
            padding: 1.5px 4px;
            border: 0.5px solid #ccc;
        }

        .qr-wrapper {
            display: inline-block;
            padding: 4px;
            border: 1px solid #ccc;
            background: #fff;
        }
        .qr-wrapper svg {
            width: 90px;
            height: 90px;
        }
        .qr-label {
            font-size: 6pt;
            color: #666;
            margin-top: 2px;
        }

        .signature {
            margin-top: 12px;
            width: 100%;
        }
        .signature td {
            text-align: center;
            width: 33%;
            font-size: 7pt;
            vertical-align: top;
        }
        .signature .role {
            font-weight: 600;
            color: #333;
            margin-bottom: 2px;
        }
        .signature .line {
            margin-top: 28px;
            padding-top: 2px;
            font-weight: 700;
            font-size: 7.5pt;
            color: #000;
            border-top: 0.5px solid #999;
        }
        .signature .nip {
            font-size: 6.5pt;
            color: #555;
        }

        .footer {
            text-align: center;
            font-size: 6pt;
            color: #999;
            margin-top: 6px;
            padding-top: 3px;
            border-top: 0.5px solid #ddd;
        }

        .tag-item {
            display: inline-block;
            padding: 1px 4px;
            margin: 1px 2px 1px 0;
            border: 0.5px solid #bbb;
            border-radius: 2px;
            font-size: 6.5pt;
            background: #fafafa;
        }

        .status-badge {
            display: inline-block;
            padding: 1px 6px;
            font-size: 7pt;
            font-weight: 700;
        }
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
        $creator = $archive->creator;
        $lokasi = $archive->storageLocation
            ? ($archive->storageLocation->ruang ?: '') . ($archive->storageLocation->rak ? ' Rak '.$archive->storageLocation->rak : '') . ($archive->storageLocation->box ? ' Box '.$archive->storageLocation->box : '') . ($archive->storageLocation->map ? ' Map '.$archive->storageLocation->map : '')
            : ($archive->lokasi_fisik ?? '-');
    @endphp

    <div class="kop">
        <div class="instansi">Kantor Kementerian Agama Kabupaten Lebak</div>
        <div class="sub">Jl. Siliwangi No. 10, Lebak, Banten</div>
        <div class="title">KARTU ARSIP</div>
    </div>

    <table class="layout-dua">
        <tr>
            <td class="kiri">
                <div class="header-arsip">
                    <div class="nomor">{{ $archive->nomor_arsip }}</div>
                    <div class="judul">{{ $archive->judul_arsip }}</div>
                </div>

                <div class="section-title">Identitas Arsip</div>
                <table class="info">
                    <tr>
                        <td class="label">Klasifikasi</td>
                        <td class="value">{{ $archive->kode_klasifikasi }}@if($archive->classification) — {{ $archive->classification->nama_klasifikasi }}@endif</td>
                    </tr>
                    <tr>
                        <td class="label">Tahun</td>
                        <td class="value">{{ $archive->tahun ?? '-' }}</td>
                    </tr>
                    <tr>
                        <td class="label">Status</td>
                        <td class="value">{{ $statusLabels[$archive->status->value] ?? $archive->status->value }}</td>
                    </tr>
                    <tr>
                        <td class="label">Unit Pengolah</td>
                        <td class="value">{{ $archive->unit?->nama_unit ?? '-' }}</td>
                    </tr>
                    <tr>
                        <td class="label">Tingkat Perkembangan</td>
                        <td class="value">{{ ucfirst($archive->tingkat_perkembangan ?? '-') }}</td>
                    </tr>
                    <tr>
                        <td class="label">Tingkat Keamanan</td>
                        <td class="value">{{ $archive->securityLevel?->nama_tingkat ?? '-' }}</td>
                    </tr>
                    <tr>
                        <td class="label">Jumlah Berkas</td>
                        <td class="value">{{ $archive->jumlah_berkas }} {{ $archive->satuan ?? 'Berkas' }}</td>
                    </tr>
                    <tr>
                        <td class="label">Lokasi Simpan</td>
                        <td class="value">{{ $lokasi }}</td>
                    </tr>
                </table>

                @if($archive->retentionSchedule)
                <div class="section-title">Retensi</div>
                <table class="info">
                    <tr>
                        <td class="label">Retensi Aktif</td>
                        <td class="value">{{ $archive->retentionSchedule->retensi_aktif_tahun }} tahun</td>
                    </tr>
                    <tr>
                        <td class="label">Retensi Inaktif</td>
                        <td class="value">{{ $archive->retentionSchedule->retensi_inaktif_tahun }} tahun</td>
                    </tr>
                    <tr>
                        <td class="label">Nasib Akhir</td>
                        <td class="value">{{ ucfirst($archive->retentionSchedule->nasib_akhir->value) }}@if($archive->retentionSchedule->dasar_pertimbangan) — {{ $archive->retentionSchedule->dasar_pertimbangan }}@endif</td>
                    </tr>
                </table>
                @endif

                @if($archive->uraian)
                <div class="section-title">Uraian</div>
                <p style="font-size:7.5pt;margin:2px 0;">{{ $archive->uraian }}</p>
                @endif

                @if($archive->keterangan)
                <div class="section-title">Keterangan</div>
                <p style="font-size:7.5pt;margin:2px 0;">{{ $archive->keterangan }}</p>
                @endif

                @if($archive->tags->count() > 0)
                <div class="section-title">Tag</div>
                <p style="margin:2px 0;">
                    @foreach($archive->tags as $tag)
                    <span class="tag-item">{{ $tag->nama_tag }}</span>
                    @endforeach
                </p>
                @endif
            </td>
            <td class="kanan">
                <div class="qr-wrapper">
                    <img src="{{ $qrSvg }}" alt="QR Code" style="width:90px;height:90px;">
                </div>
                <div class="qr-label">Scan untuk verifikasi</div>

                <div style="margin-top:10px;font-size:6.5pt;color:#555;text-align:left;border-top:0.5px solid #ddd;padding-top:6px;">
                    <strong style="font-size:7pt;">Metadata</strong><br>
                    Dibuat: {{ \Carbon\Carbon::parse($archive->created_at)->format('d/m/Y') }}<br>
                    Oleh: {{ $creator?->name ?? '-' }}<br>
                    @if($archive->verified_at)
                    Verifikasi: {{ \Carbon\Carbon::parse($archive->verified_at)->format('d/m/Y') }}<br>
                    @endif
                    Cetak: {{ now()->format('d/m/Y H:i') }}
                </div>
            </td>
        </tr>
    </table>

    @if($archive->files->count() > 0)
    <div class="section-title">File Digital</div>
    <table class="files">
        <thead>
            <tr><th style="width:5%">No</th><th style="width:50%">Nama File</th><th style="width:25%">Tipe</th><th style="width:20%">Ukuran</th></tr>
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
        <table style="width:100%;">
            <tr>
                <td>
                    <div class="role">Petugas,</div>
                    <div style="margin-top:32px;font-weight:700;">{{ $creator?->name ?? '-' }}</div>
                    <div class="nip">NIP{{ $creator?->nip ? '. '.$creator->nip : '' }}</div>
                </td>
                <td>
                    <div class="role">Mengetahui,</div>
                    <div style="margin-top:32px;">_______________</div>
                    <div class="nip">NIP. ________________</div>
                </td>
                <td>
                    <div class="role">Kepala Unit,</div>
                    <div style="margin-top:32px;">_______________</div>
                    <div class="nip">NIP. ________________</div>
                </td>
            </tr>
        </table>
    </div>

    <div class="footer">
        Dokumen ini dicetak dari sistem {{ $sharedAppName ?? 'SARI' }} — {{ now()->format('d/m/Y H:i') }}
    </div>

</body>
</html>
