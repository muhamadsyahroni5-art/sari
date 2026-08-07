<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>{{ $type === 'masuk' ? 'Buku Agenda Surat Masuk' : 'Buku Agenda Surat Keluar' }}</title>
<style>
    @page { margin: 5mm 8mm; }
    body {
        font-family: 'DejaVu Sans', sans-serif;
        font-size: 9px;
        color: #212121;
        line-height: 1.3;
    }
    .disp {
        padding: .3rem 0;
        margin-bottom: .2rem;
    }
    table.kop {
        width: 100%;
        border: none;
        border-collapse: collapse;
        margin-bottom: 0;
    }
    table.kop tr {
        border: none;
    }
    table.kop td {
        border: none;
        padding: 0;
        vertical-align: middle;
    }
    .kop-logo {
        width: 22mm;
        text-align: center;
    }
    .kop-logo img {
        width: 20mm;
    }
    .kop-text {
        text-align: center;
    }
    .up {
        text-transform: uppercase;
        margin: 0;
        line-height: 1rem;
        font-size: 11px;
        font-weight: normal;
    }
    #nama {
        font-size: 15px;
        font-weight: bold;
        text-transform: uppercase;
        margin: 0;
        line-height: 1rem;
    }
    .status {
        margin: 0;
        font-size: 10px;
        font-weight: normal;
        line-height: 1rem;
    }
    #alamat {
        margin: 0;
        font-size: 10px;
        line-height: 1rem;
    }
    .separator {
        border-bottom: 2px solid #616161;
        margin: .3rem 0 .5rem;
    }
    .title {
        text-align: center;
        font-size: 14px;
        font-weight: bold;
        text-transform: uppercase;
        margin: 0 0 .2rem;
    }
    .periode {
        text-align: center;
        font-size: 10px;
        margin: 0 0 .5rem;
    }
    table.grid {
        width: 100%;
        border-collapse: collapse;
        font-size: 8px;
    }
    table.grid th {
        border: 1px solid #444;
        background: #eee;
        padding: 4px 3px;
        font-weight: bold;
        text-align: center;
    }
    table.grid td {
        border: 1px solid #444;
        padding: 4px 3px;
        vertical-align: top;
    }
    .tgh {
        text-align: center;
    }
    .tgl {
        white-space: nowrap;
        text-align: center;
    }
    .footer {
        text-align: center;
        font-size: 7.5px;
        color: #666;
        margin-top: 10px;
    }
</style>
</head>
<body>

<div class="disp">
    <table class="kop">
        <tr>
            <td class="kop-logo">
                @if (!empty($logoDataUri))
                    <img src="{{ $logoDataUri }}" alt="Logo" />
                @endif
            </td>
            <td class="kop-text">
                <h6 class="up">KEMENTERIAN AGAMA REPUBLIK INDONESIA</h6>
                <h5 class="up" id="nama">{{ $sharedInstitutionName ?: 'KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK' }}</h5>
                <h6 class="status">{{ $sharedInstitutionAddress ?: 'Jl. Siliwangi No.2, Muara Ciujung Timur, Kec. Rangkasbitung, Kabupaten Lebak, Banten 42314' }}</h6>
                <span id="alamat">Email: {{ $sharedInstitutionEmail ?: 'Sekjen_416610@kemenag.go.id' }}</span>
            </td>
        </tr>
    </table>
</div>
<div class="separator"></div>

<p class="title">Buku Agenda Surat {{ $type === 'masuk' ? 'Masuk' : 'Keluar' }}</p>
@php
    $fmt = fn ($v) => $v ? \Carbon\Carbon::parse($v)->locale('id')->translatedFormat('d F Y') : '..................';
    $dariLabel = $fmt($dari ?? null);
    $sampaiLabel = $fmt($sampai ?? null);
@endphp
@if ($dari || $sampai)
    <p class="periode">Periode: {{ $dariLabel }} s.d. {{ $sampaiLabel }}</p>
@endif

<table class="grid">
    <thead>
        <tr>
            <th style="width:5%">No</th>
            <th style="width:10%">No Agenda</th>
            <th style="width:13%">Nomor Surat</th>
            <th style="width:22%">Isi Ringkas</th>
            @if ($type === 'masuk')
                <th style="width:14%">Asal Surat</th>
            @else
                <th style="width:14%">Tujuan</th>
            @endif
            <th style="width:8%">Kode</th>
            <th style="width:9%">Tanggal Surat</th>
            @if ($type === 'masuk')
                <th style="width:9%">Tanggal Diterima</th>
                <th style="width:10%">Penerima</th>
            @endif
        </tr>
    </thead>
    <tbody>
        @forelse($letters as $i => $letter)
            <tr>
                <td class="tgh">{{ $i + 1 }}</td>
                <td class="tgh">{{ $letter->nomor_agenda }}</td>
                <td>{{ $letter->nomor_surat }}</td>
                <td>{{ $letter->perihal ?: $letter->isi_ringkas }}</td>
                @if ($type === 'masuk')
                    <td>{{ $letter->pengirim }}</td>
                @else
                    <td>{{ $letter->tujuan }}</td>
                @endif
                <td class="tgh">{{ $letter->kode_klasifikasi }}</td>
                <td class="tgl">{{ $letter->tanggal_surat ? \Carbon\Carbon::parse($letter->tanggal_surat)->locale('id')->translatedFormat('d/m/Y') : '' }}</td>
                @if ($type === 'masuk')
                    <td class="tgl">{{ $letter->tanggal_diterima ? \Carbon\Carbon::parse($letter->tanggal_diterima)->locale('id')->translatedFormat('d/m/Y') : '' }}</td>
                    <td class="tgh">{{ $letter->creator?->name }}</td>
                @endif
            </tr>
        @empty
            <tr>
                <td class="tgh" colspan="{{ $type === 'masuk' ? 9 : 7 }}">Tidak ada data</td>
            </tr>
        @endforelse
    </tbody>
</table>

<div class="footer">Dicetak {{ now()->format('d/m/Y H:i') }} &mdash; {{ $sharedAppName }}</div>

</body>
</html>
