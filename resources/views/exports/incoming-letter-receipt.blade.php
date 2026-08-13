<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Tanda Terima Surat Masuk</title>
<style>
    @page { margin: 15mm 20mm; }
    body { font-family: 'DejaVu Sans', sans-serif; font-size: 9pt; color: #000; line-height: 1.4; }

    table.kop {
        width: 100%;
        border: none;
        border-collapse: collapse;
        margin-bottom: 0;
    }
    table.kop tr, table.kop td {
        border: none;
    }
    table.kop td {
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
        line-height: 1.1;
        font-size: 13px;
        font-weight: normal;
    }
    #nama {
        font-size: 16px;
        font-weight: bold;
        text-transform: uppercase;
        margin: 0;
        line-height: 1.1;
    }
    .status {
        margin: 0;
        font-size: 8px;
        font-weight: normal;
        line-height: 1.1;
    }
    #alamat {
        margin: 0;
        font-size: 8px;
        line-height: 1.1;
    }
    .separator {
        border-bottom: 2px solid #616161;
        margin: 2px 0 8px;
    }

    .title { text-align: center; margin: 10px 0; }
    .title h2 { font-size: 11pt; font-weight: 700; text-transform: uppercase; text-decoration: underline; margin: 0; letter-spacing: 1px; }

    table.data { width: 100%; border-collapse: collapse; margin: 16px 0; }
    table.data td { padding: 4px 6px; vertical-align: top; font-size: 9pt; }
    table.data .lbl { width: 120px; font-weight: 600; }
    table.data .sep { width: 8px; text-align: center; }
    table.data .val { border-bottom: 1px solid #ccc; }
    table.data .val strong { font-size: 9.5pt; }

    .body-text { margin: 12px 0; font-size: 9pt; text-align: justify; }

    .signature { margin-top: 24px; display: flex; justify-content: flex-end; }
    .signature .box { text-align: center; width: 220px; }
    .signature .box .place-date { font-size: 9pt; margin-bottom: 4px; }
    .signature .box .label-jabatan { font-size: 9pt; margin-bottom: 50px; font-weight: 600; }
    .signature .box .ttd-line { padding-top: 4px; }
    .signature .box .ttd-line .name { font-size: 10pt; font-weight: 700; text-transform: uppercase; }
    .signature .box .ttd-line .nip { font-size: 8pt; }

    .footer-meta { text-align: center; font-size: 7pt; color: #999; margin-top: 16px; border-top: 1px solid #ddd; padding-top: 6px; }
</style>
</head>
<body>

    <table class="kop">
        <tr>
            <td class="kop-logo">
                @if (!empty($logoDataUri))
                    <img src="{{ $logoDataUri }}" alt="Logo" />
                @endif
            </td>
            <td class="kop-text">
                <p class="up">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
                <p class="up" id="nama">{{ $sharedInstitutionName ?: 'KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK' }}</p>
                <p class="status">{{ $sharedInstitutionAddress ?: 'Jl. Siliwangi No.2, Muara Ciujung Timur, Kec. Rangkasbitung, Kabupaten Lebak, Banten 42314' }}</p>
                <p class="status" id="alamat">Email: {{ $sharedInstitutionEmail ?: 'Sekjen_416610@kemenag.go.id' }}</p>
            </td>
        </tr>
    </table>
    <div class="separator"></div>

    <div class="title">
        <h2>Tanda Terima Surat Masuk</h2>
    </div>

    <table class="data">
        <tr>
            <td class="lbl">Nomor Agenda</td>
            <td class="sep">:</td>
            <td class="val"><strong>{{ $letter->nomor_agenda }}</strong></td>
        </tr>
        <tr>
            <td class="lbl">Nomor Surat</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->nomor_surat }}</td>
        </tr>
        <tr>
            <td class="lbl">Tanggal Surat</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->tanggal_surat?->locale('id')->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td class="lbl">Tanggal Diterima</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->tanggal_diterima?->locale('id')->translatedFormat('d F Y') }}</td>
        </tr>
        <tr>
            <td class="lbl">Pengirim</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->pengirim }}</td>
        </tr>
        <tr>
            <td class="lbl">Perihal</td>
            <td class="sep">:</td>
            <td class="val"><strong>{{ $letter->perihal }}</strong></td>
        </tr>
        <tr>
            <td class="lbl">Klasifikasi</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->classification ? $letter->classification->kode_klasifikasi.' - '.$letter->classification->nama_klasifikasi : '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">Unit Tujuan</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->unit_tujuan?->nama_unit ?? '-' }}</td>
        </tr>
        <tr>
            <td class="lbl">Sifat</td>
            <td class="sep">:</td>
            <td class="val">{{ ucfirst(str_replace('_', ' ', $letter->sifat)) }}</td>
        </tr>
        <tr>
            <td class="lbl">Tingkat Keamanan</td>
            <td class="sep">:</td>
            <td class="val">{{ ucfirst($letter->tingkat_keamanan) }}</td>
        </tr>
        @if($letter->lampiran)
        <tr><td class="lbl">Lampiran</td><td class="sep">:</td><td class="val">{{ $letter->lampiran }}</td></tr>
        @endif
        @if($letter->nomor_berkas)
        <tr><td class="lbl">Nomor Berkas</td><td class="sep">:</td><td class="val">{{ $letter->nomor_berkas }}</td></tr>
        @endif
        @if($letter->tembusan)
        <tr><td class="lbl">Tembusan</td><td class="sep">:</td><td class="val">{{ $letter->tembusan }}</td></tr>
        @endif
    </table>

    <p class="body-text">
        Telah diterima oleh Kantor Kementerian Agama Kabupaten Lebak pada hari
        {{ now()->locale('id')->translatedFormat('l, d F Y') }} pukul {{ now()->format('H:i') }} WIB
        dalam keadaan baik dan lengkap untuk ditindaklanjuti sebagaimana mestinya.
    </p>

    <div class="signature">
        <div class="box">
            <p class="place-date">Rangkasbitung, {{ now()->locale('id')->translatedFormat('d F Y') }}</p>
            <p class="label-jabatan">Petugas Penerima,</p>
            <div class="ttd-line">
                <p class="name">{{ auth()->user()->name ?? '__________________________' }}</p>
            </div>
        </div>
    </div>

    <div style="clear:both;"></div>

    <div class="footer-meta">
        Dicetak pada {{ now()->format('d/m/Y H:i:s') }} &mdash; {{ $sharedAppName }} &mdash; Dokumen ini merupakan bukti penerimaan yang sah
    </div>

</body>
</html>
