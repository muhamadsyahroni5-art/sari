<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Surat Peminjaman Arsip</title>
    <style>
        @page { margin: 15mm 20mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 10pt; color: #000; line-height: 1.3; }
        .kop { text-align: center; margin-bottom: 10px; }
        .kop .logo-text { font-size: 13pt; font-weight: 700; text-transform: uppercase; letter-spacing: 3px; margin: 0 0 2px; }
        .kop .address { font-size: 8pt; margin: 2px 0; }
        .kop .border-line { border-bottom: 3px solid #000; margin-top: 8px; }
        .kop .border-line-thin { border-bottom: 1px solid #000; margin-bottom: 10px; }
        .title { text-align: center; margin: 15px 0; }
        .title h2 { font-size: 12pt; text-transform: uppercase; margin: 0; }
        .content p { margin: 1px 0; }
        table.detail { width: 100%; border-collapse: collapse; margin: 8px 0; }
        table.detail td { padding: 5px 6px; vertical-align: top; font-size: 9pt; }
        table.detail td.lbl { width: 130px; font-weight: 600; }
        table.detail td.sep { width: 8px; text-align: center; }
        table.detail td.val { }
        .signature { margin-top: 50px; }
        .signature table { width: 100%; }
        .signature td { width: 33%; text-align: center; padding: 20px 0; font-size: 9pt; vertical-align: top; }
        .signature .space { height: 70px; }
        .signature .sig-label { font-weight: 600; margin-bottom: 2px; }
        .signature .sig-sub { font-size: 8pt; margin-top: 1px; }
        .footer { text-align: center; font-size: 8pt; color: #999; margin-top: 30px; padding-top: 10px; border-top: 1px solid #ddd; }
    </style>
</head>
<body>
    <div class="kop">
        <p class="logo-text">KANTOR KEMENTERIAN AGAMA KABUPATEN LEBAK</p>
        <p class="address">Jl. Siliwangi No.2, Muara Ciujung Timur, Kec. Rangkasbitung, Kabupaten Lebak, Banten 42314</p>
        <p class="address">Telp: (0252) 207xxx | Email: admin@siadi.test</p>
        <div class="border-line"></div>
        <div class="border-line-thin"></div>
    </div>

    <div class="title">
        <h2>SURAT PEMINJAMAN ARSIP</h2>
        <p>Nomor: {{ $borrow->id }}/PMJ/{{ now()->format('Y') }}</p>
    </div>

    <div class="content">
        <p>Yang bertanda tangan di bawah ini:</p>

        <table class="detail">
            <tr>
                <td class="lbl">Nama</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->nama_peminjam ?? $borrow->peminjam?->name ?? '-' }}</td>
            </tr>
            <tr>
                <td class="lbl">NIP</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->nip_peminjam ?? $borrow->peminjam?->nip ?? '-' }}</td>
            </tr>
            <tr>
                <td class="lbl">Unit</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->unit_peminjam ?? $borrow->peminjam?->unit?->nama_unit ?? '-' }}</td>
            </tr>
            <tr>
                <td class="lbl">Telepon</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->telepon_peminjam ?? $borrow->peminjam?->telepon ?? '-' }}</td>
            </tr>
        </table>

        <p>Telah meminjam arsip sebagai berikut:</p>

        <table class="detail">
            <tr>
                <td class="lbl">Nomor / Kode Arsip</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->archive?->nomor_arsip ?? '-' }}</td>
            </tr>
            <tr>
                <td class="lbl">Judul Arsip</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->archive?->judul_arsip ?? '-' }}</td>
            </tr>
            <tr>
                <td class="lbl">Perihal</td>
                <td class="sep">:</td>
                <td class="val">{{ $borrow->alasan_peminjaman }}</td>
            </tr>
        </table>

        <p>Dan akan mengembalikan pada tanggal : <strong>{{ $borrow->batas_waktu?->format('d/m/Y') ?? '-' }}</strong></p>
        <p>Demikian surat peminjaman ini dibuat untuk dipergunakan sebagaimana mestinya.</p>
    </div>

    <div class="signature">
        <table>
            <tr>
                <td>
                    <div class="sig-label">Petugas yang Melayani</div>
                    <div class="space"></div>
                    <div class="sig-sub">{{ $borrow->peminjam?->name ?? '........................................' }}</div>
                    <div class="sig-sub">NIP. {{ $borrow->peminjam?->nip ?? '' }}</div>
                </td>
                <td>
                    <div class="sig-label">Peminjam</div>
                    <div class="space"></div>
                    <div class="sig-sub">{{ $borrow->nama_peminjam ?? $borrow->peminjam?->name ?? '........................................' }}</div>
                    <div class="sig-sub">NIP. {{ $borrow->nip_peminjam ?? $borrow->peminjam?->nip ?? '' }}</div>
                </td>
                <td>
                    <div class="sig-label">Yang Mengetahui / Menyetujui</div>
                    <div class="space"></div>
                    <div class="sig-sub">{{ $borrow->penyetuju?->name ?? '........................................' }}</div>
                    <div class="sig-sub">NIP. {{ $borrow->penyetuju?->nip ?? '' }}</div>
                </td>
            </tr>
        </table>
    </div>

    <div class="footer">
        <p>Sistem Informasi Arsip Dinamis (SIADI) &mdash; Dicetak pada {{ now()->format('d/m/Y H:i:s') }}</p>
    </div>
</body>
</html>
