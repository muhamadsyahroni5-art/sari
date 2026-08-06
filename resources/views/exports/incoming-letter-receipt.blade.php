<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Tanda Terima Surat Masuk</title>
<style>
    @page { margin: 15mm 20mm; }
    body { font-family: 'DejaVu Sans', sans-serif; font-size: 9pt; color: #000; line-height: 1.4; }

    .kop { text-align: center; margin-bottom: 16px; }
    .kop .logo-text { font-size: 12pt; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 2px; }
    .kop .logo-sub { font-size: 10.5pt; font-weight: 700; text-transform: uppercase; margin: 0 0 2px; }
    .kop .address { font-size: 8pt; margin: 1px 0; }
    .kop .border-line { border-bottom: 3px solid #000; margin-top: 8px; }
    .kop .border-line-thin { border-bottom: 1px solid #000; margin-bottom: 10px; }

    .title { text-align: center; margin: 16px 0; }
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
    .signature .box .ttd-line { border-top: 1.5px solid #000; padding-top: 4px; }
    .signature .box .ttd-line .name { font-size: 10pt; font-weight: 700; text-transform: uppercase; }
    .signature .box .ttd-line .nip { font-size: 8pt; }

    .footer-meta { text-align: center; font-size: 7pt; color: #999; margin-top: 16px; border-top: 1px solid #ddd; padding-top: 6px; }
</style>
</head>
<body>

    <div class="kop">
        <p class="logo-text">KEMENTERIAN AGAMA REPUBLIK INDONESIA</p>
        <p class="logo-sub">KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK</p>
        <p class="address">Jl. Siliwangi No. 2 Rangkasbitung Telp/fax. 0252 201319</p>
        <p class="address">Email: Sekjen_416610@kemenag.go.id</p>
        <div class="border-line"></div>
        <div class="border-line-thin"></div>
    </div>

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
            <td class="val">{{ $letter->tanggal_surat?->format('d F Y') }}</td>
        </tr>
        <tr>
            <td class="lbl">Tanggal Diterima</td>
            <td class="sep">:</td>
            <td class="val">{{ $letter->tanggal_diterima?->format('d F Y') }}</td>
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
            <td class="val">{{ $letter->classification?->nama_klasifikasi ?? '-' }}</td>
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
        {{ now()->format('l, d F Y') }} pukul {{ now()->format('H:i') }} WIB
        dalam keadaan baik dan lengkap untuk ditindaklanjuti sebagaimana mestinya.
    </p>

    <div class="signature">
        <div class="box">
            <p class="place-date">Rangkasbitung, {{ now()->format('d F Y') }}</p>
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
