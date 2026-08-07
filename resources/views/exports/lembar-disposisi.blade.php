<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Lembar Disposisi</title>
<style>
    @page { margin: 5mm 8mm; }
    body {
        font-family: 'DejaVu Sans', sans-serif;
        font-size: 11px;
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
        font-size: 13px;
        font-weight: normal;
    }
    #nama {
        font-size: 17px;
        font-weight: bold;
        text-transform: uppercase;
        margin: 0;
        line-height: 1rem;
    }
    .status {
        margin: 0;
        font-size: 12px;
        font-weight: normal;
        line-height: 1rem;
    }
    #alamat {
        margin: 0;
        font-size: 12px;
        line-height: 1rem;
    }
    .separator {
        border-bottom: 2px solid #616161;
        margin: .3rem 0 .6rem;
    }
    table {
        background: #fff;
        padding: 0;
        width: 100%;
        font-size: 11px;
        color: #212121;
        border-collapse: collapse;
        margin-bottom: 4px;
    }
    tr, td, th {
        border: 1px solid #444;
        padding: 3px 5px;
        vertical-align: top;
    }
    .tgh {
        text-align: center;
    }
    #lbr {
        font-size: 15px;
        font-weight: bold;
    }
    .isi {
        height: 88px;
    }
    .isi td {
        height: 88px;
    }
    .tulis {
        height: 38px;
    }
    .tulis td {
        height: 38px;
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

<table id="tbl">
    <tbody>
        <tr>
            <td class="tgh" id="lbr" colspan="5">LEMBAR DISPOSISI</td>
        </tr>
        <tr>
            <td class="tgh" colspan="5">PERHATIAN: dilarang memisahkan sehelai surat pun yang digabung dalam berkas ini</td>
        </tr>
        <tr>
            <td width="15%"><strong>Nomor Surat</strong></td>
            <td width="50%">: {{ $letter->nomor_surat }}</td>
            <td width="5%"><strong>Status</strong></td>
            <td width="10%">:1. Asli</td>
            <td width="20%">2. Tembusan</td>
        </tr>
        <tr>
            <td><strong>Tanggal Surat</strong></td>
            <td>: {{ $letter->tanggal_surat?->format('d-m-Y') }}</td>
            <td><strong>Sifat</strong></td>
            <td colspan="2">: 1. Sangat Segera<br/>
                : 2. Segera<br/>
                : 3. Biasa<br/>
            </td>
        </tr>
        <tr>
            <td><strong>Diterima Tanggal</strong></td>
            <td>: {{ $letter->tanggal_diterima?->format('d-m-Y') }}</td>
            <td><strong>Indeks Berkas</strong></td>
            <td colspan="2">: {{ $letter->indeks }}</td>
        </tr>
        <tr>
            <td><strong>No. Agenda</strong></td>
            <td>: {{ $letter->nomor_agenda }}</td>
            <td><strong>Kode</strong></td>
            <td colspan="2">: {{ $letter->kode_klasifikasi }}</td>
        </tr>
        <tr>
            <td><strong>Dari</strong></td>
            <td colspan="4">: {{ $letter->pengirim }}</td>
        </tr>
        <tr>
            <td><strong>Perihal</strong></td>
            <td colspan="4">: {{ $letter->perihal }}</td>
        </tr>
    </tbody>
</table>

@php
    $unitList = $units->pluck('nama_unit')->filter()->values()->all();
@endphp

<table>
    <tbody>
        <tr>
            <td colspan="2" width="60%"><strong>Disposisi Kankemenag/Kasubag TU Kepada:</strong></td>
            <td colspan="2" width="40%"><strong>Petunjuk:</strong></td>
        </tr>
        <tr>
            <td rowspan="2" width="30%">
                @forelse(array_slice($unitList, 0, 6) as $u)
                    {{ $loop->index + 1 }}. {{ $u }}<br/>
                @empty
                    -
                @endforelse
            </td>
            <td rowspan="2" width="30%">
                @forelse(array_slice($unitList, 6, 6) as $u)
                    {{ $loop->index + 7 }}. {{ $u }}<br/>
                @empty
                    -
                @endforelse
            </td>
            <td width="20%">
                1. Setuju<br/>
                2. Tolak<br/>
                3. Teliti&amp;pendapat<br/>
                4. Untuk diketahui<br/>
                5. Selesaikan<br/>
                6. Sesuai catatan<br/>
                7. Untuk perhatian<br/>
                8. Edarkan<br/>
            </td>
            <td width="20%">
                9. Jawab<br/>
                10. Perbaiki<br/>
                11. Bicara dengan saya<br/>
                12. Bicara bersama<br/>
                13. Ingatkan<br/>
                14. Simpan<br/>
                15. Disiapkan<br/>
                16. Harap dihadiri/diwakilkan<br/>
            </td>
        </tr>
        <tr>
            <td colspan="2">lain-lain : ........................................<br/></td>
        </tr>
        <tr>
            <td colspan="4" height="30px">CATATAN: </td>
        </tr>
        <tr>
            <td colspan="2"><strong>Tanggal Penyelesaian :</strong> </td>
            <td colspan="2"><strong>Diajukan kembali Tanggal :</strong> </td>
        </tr>
        <tr>
            <td colspan="2">Penerima :</td>
            <td colspan="2">Penerima :</td>
        </tr>
        <tr>
            <td colspan="2"><strong>Disposisi Kepala Kantor :</strong></td>
            <td colspan="2"><strong>Disposisi Kepala Subag TU :</strong></td>
        </tr>
        @forelse($letter->dispositions as $d)
            <tr class="isi">
                <td colspan="2">
                    <strong>Isi Disposisi :</strong><br/>{{ $d->catatan_instruksi }}
                    <div style="height: 18px;"></div>
                    <strong>Batas Waktu</strong> : {{ $d->deadline_tindak_lanjut?->format('d-m-Y') }}<br/>
                    <strong>Sifat</strong> : {{ $letter->sifat ? ucfirst(str_replace('_', ' ', $letter->sifat)) : '-' }}<br/>
                    <strong>Catatan</strong> :<br/> {{ $d->tujuan_lainnya }}
                    <div style="height: 15px;"></div>
                </td>
                <td colspan="2">
                    <strong>Diteruskan Kepada</strong> : <br/>
                    @php
                        $tujuan = collect();
                        foreach ($letter->dispositions as $dd) {
                            $tujuan = $tujuan->concat($dd->units->pluck('nama_unit'));
                            if ($dd->tujuan_lainnya) {
                                $tujuan->push($dd->tujuan_lainnya);
                            }
                        }
                    @endphp
                    {!! $tujuan->unique()->implode(', ') ?: '&nbsp;' !!}
                </td>
            </tr>
        @empty
            <tr class="isi">
                <td colspan="2"><strong>Isi Disposisi :</strong></td>
                <td colspan="2"><strong>Kepada</strong> : <br/>Petunjuk :</td>
            </tr>
        @endforelse
        <tr class="tulis">
            <td colspan="2" style="height: 38px;">Kepada :<br/></td>
            <td colspan="2" style="height: 38px;">Kepada :<br/></td>
        </tr>
        <tr class="tulis">
            <td colspan="2" style="height: 38px;">Petunjuk :<br/></td>
            <td colspan="2" style="height: 38px;">Petunjuk :<br/></td>
        </tr>
        <tr>
            <td colspan="4" height="26px">Tanggal Penyelesaian: <br/>Penerima :</td>
        </tr>
    </tbody>
</table>

</body>
</html>
