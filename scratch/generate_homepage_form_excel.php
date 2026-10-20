<?php

declare(strict_types=1);

require __DIR__ . '/../vendor/autoload.php';

use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;

$spreadsheet = new Spreadsheet();
$spreadsheet->getProperties()
    ->setCreator('Hasibuan Design')
    ->setTitle('Form Isian Konten Halaman Pengaturan Beranda')
    ->setSubject('Formulir Kolom Pengaturan Homepage')
    ->setDescription('Formulir Excel dengan kolom yang sesuai dengan formulir pada halaman http://127.0.0.1:8001/admin/settings/homepage');

$darkHeaderStyle = [
    'font' => ['bold' => true, 'size' => 10, 'color' => ['argb' => 'FFFFFFFF']],
    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FF18181B']],
    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['argb' => 'FF3F3F46']]],
];

$amberHeaderStyle = [
    'font' => ['bold' => true, 'size' => 10, 'color' => ['argb' => 'FFFFFFFF']],
    'alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER, 'vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FFD97706']],
    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['argb' => 'FFB45309']]],
];

$exampleRowStyle = [
    'font' => ['size' => 10, 'color' => ['argb' => 'FF475569'], 'italic' => true],
    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FFF8FAFC']],
    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_THIN, 'color' => ['argb' => 'FFE2E8F0']]],
];

$clientInputStyle = [
    'font' => ['bold' => true, 'size' => 11, 'color' => ['argb' => 'FF0F172A']],
    'alignment' => ['vertical' => Alignment::VERTICAL_CENTER, 'wrapText' => true],
    'fill' => ['fillType' => Fill::FILL_SOLID, 'startColor' => ['argb' => 'FFFFFBEB']],
    'borders' => ['allBorders' => ['borderStyle' => Border::BORDER_MEDIUM, 'color' => ['argb' => 'FFF59E0B']]],
];

function applyTableStyling($sheet, $startCol, $endCol, $headerRow, $exampleRow, $clientRow) {
    global $amberHeaderStyle, $exampleRowStyle, $clientInputStyle;
    $sheet->getStyle("{$startCol}{$headerRow}:{$endCol}{$headerRow}")->applyFromArray($amberHeaderStyle);
    $sheet->getRowDimension($headerRow)->setRowHeight(32);

    $sheet->getStyle("{$startCol}{$exampleRow}:{$endCol}{$exampleRow}")->applyFromArray($exampleRowStyle);
    $sheet->getRowDimension($exampleRow)->setRowHeight(48);

    $sheet->getStyle("{$startCol}{$clientRow}:{$endCol}{$clientRow}")->applyFromArray($clientInputStyle);
    $sheet->getRowDimension($clientRow)->setRowHeight(55);
}

// ========================================================
// SHEET 1: MASTER OVERVIEW (SEMUA FORM HOMEPAGE)
// ========================================================
$sheetMaster = $spreadsheet->getActiveSheet();
$sheetMaster->setTitle('1. Master Form Beranda');

$sheetMaster->mergeCells('A1:I1');
$sheetMaster->setCellValue('A1', 'FORMULIR PENGISIAN KONTEN HOMEPAGE (ADMIN SETTINGS HOMEPAGE)');
$sheetMaster->getStyle('A1')->getFont()->setBold(true)->setSize(15)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetMaster->getStyle('A1')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF18181B');
$sheetMaster->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER);
$sheetMaster->getRowDimension(1)->setRowHeight(38);

$sheetMaster->mergeCells('A2:I2');
$sheetMaster->setCellValue('A2', 'URL Target: http://127.0.0.1:8001/admin/settings/homepage | Kolom di bawah dibuat persis per bagian formulir halaman admin. Baris kuning adalah tempat klien mengisi konten.');
$sheetMaster->getStyle('A2')->getFont()->setItalic(true)->setSize(10)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FF52525B'));
$sheetMaster->getStyle('A2')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FFF4F4F5');
$sheetMaster->getStyle('A2')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER);
$sheetMaster->getRowDimension(2)->setRowHeight(24);

// Section 1 in Master: Categories Gallery
$sheetMaster->mergeCells('A4:I4');
$sheetMaster->setCellValue('A4', 'BAGIAN: CATEGORIES GALLERY (VITRUVIAN GALLERY & GRAND BANNER)');
$sheetMaster->getStyle('A4')->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetMaster->getStyle('A4')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetMaster->getRowDimension(4)->setRowHeight(26);

$catHeaders = [
    'A5' => 'TIPE BARIS',
    'B5' => "BADGE / TAG\nSUB-JUDUL",
    'C5' => "JUDUL UTAMA\nGALERI",
    'D5' => "BADGE KOLEKSI\nUNGGULAN",
    'E5' => "JUDUL KOLEKSI\nUNGGULAN",
    'F5' => "DESKRIPSI\nKOLEKSI",
    'G5' => "TEKS TOMBOL\nAKSI (CTA)",
    'H5' => "LINK TOMBOL\nAKSI (CTA)",
    'I5' => "FOTO BACKGROUND\nBANNER UNGGULAN",
];
foreach ($catHeaders as $c => $v) $sheetMaster->setCellValue($c, $v);
$sheetMaster->setCellValue('A6', 'Contoh / Default:');
$sheetMaster->setCellValue('B6', 'HASIBUAN DESIGN');
$sheetMaster->setCellValue('C6', 'ARCHITECTURAL PROPORTION & LIVING');
$sheetMaster->setCellValue('D6', 'SIGNATURE COLLECTION');
$sheetMaster->setCellValue('E6', 'THE MONACO OUTDOOR SUITE');
$sheetMaster->setCellValue('F6', 'Sculptural teak framework paired with weather-resistant quick-dry foam and Italian all-weather textiles.');
$sheetMaster->setCellValue('G6', 'EXPLORE COLLECTION');
$sheetMaster->setCellValue('H6', '/shop/products?filter[category]=collections');
$sheetMaster->setCellValue('I6', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef');

$sheetMaster->setCellValue('A7', 'ISIAN KLIEN:');
$sheetMaster->setCellValue('B7', '');
$sheetMaster->setCellValue('C7', '');
$sheetMaster->setCellValue('D7', '');
$sheetMaster->setCellValue('E7', '');
$sheetMaster->setCellValue('F7', '');
$sheetMaster->setCellValue('G7', '');
$sheetMaster->setCellValue('H7', '');
$sheetMaster->setCellValue('I7', '');
applyTableStyling($sheetMaster, 'A', 'I', 5, 6, 7);

// Section 2 in Master: Kategori yang Ditampilkan di Beranda
$sheetMaster->mergeCells('A9:I9');
$sheetMaster->setCellValue('A9', 'PILIHAN KATEGORI YANG DITAMPILKAN DI HALAMAN BERANDA (URUTAN TAMPILAN)');
$sheetMaster->getStyle('A9')->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetMaster->getStyle('A9')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetMaster->getRowDimension(9)->setRowHeight(26);

$catChoiceHeaders = [
    'A10' => 'TIPE BARIS',
    'B10' => "URUTAN #1\n(Dual Showcase Besar 1)",
    'C10' => "URUTAN #2\n(Dual Showcase Besar 2)",
    'D10' => "URUTAN #3\n(Grid Kolom 1)",
    'E10' => "URUTAN #4\n(Grid Kolom 2)",
    'F10' => "URUTAN #5\n(Grid Kolom 3)",
    'G10' => "URUTAN #6\n(Opsional)",
    'H10' => "URUTAN #7\n(Opsional)",
    'I10' => "PILIHAN KATEGORI TERSEDIA",
];
foreach ($catChoiceHeaders as $c => $v) $sheetMaster->setCellValue($c, $v);
$sheetMaster->setCellValue('A11', 'Contoh / Default:');
$sheetMaster->setCellValue('B11', 'Dining Sets');
$sheetMaster->setCellValue('C11', 'Corner Sets');
$sheetMaster->setCellValue('D11', 'Sun Loungers');
$sheetMaster->setCellValue('E11', 'Natural Rattan');
$sheetMaster->setCellValue('F11', 'Bar Sets');
$sheetMaster->setCellValue('G11', '-');
$sheetMaster->setCellValue('H11', '-');
$sheetMaster->setCellValue('I11', 'Pilihan: Accessories, Bar Sets, Chairs, Collections, Comfort Products, Corner Sets, Dining Sets, Flooring, Natural Rattan, Sun Loungers, Tables');

$sheetMaster->setCellValue('A12', 'ISIAN KLIEN:');
$sheetMaster->setCellValue('B12', '');
$sheetMaster->setCellValue('C12', '');
$sheetMaster->setCellValue('D12', '');
$sheetMaster->setCellValue('E12', '');
$sheetMaster->setCellValue('F12', '');
$sheetMaster->setCellValue('G12', '');
$sheetMaster->setCellValue('H12', '');
$sheetMaster->setCellValue('I12', '');
applyTableStyling($sheetMaster, 'A', 'I', 10, 11, 12);

// Section 3 in Master: Hero Section Alternatif
$sheetMaster->mergeCells('A14:I14');
$sheetMaster->setCellValue('A14', 'BAGIAN: HERO SECTION (BANNER HERO UTAMA / ALTERNATIF)');
$sheetMaster->getStyle('A14')->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetMaster->getStyle('A14')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetMaster->getRowDimension(14)->setRowHeight(26);

$heroHeaders = [
    'A15' => 'TIPE BARIS',
    'B15' => "STATUS TAMPIL\n(On / Off)",
    'C15' => "BADGE / TAG\nKATEGORI",
    'D15' => "JUDUL UTAMA\nHERO",
    'E15' => "HIGHLIGHT TEKS\nJUDUL",
    'F15' => "DESKRIPSI\nHERO",
    'G15' => "NAMA PRODUK\nUNGGULAN",
    'H15' => "FOTO / VIDEO\nHERO",
    'I15' => "TIPE MEDIA\n(image / video)",
];
foreach ($heroHeaders as $c => $v) $sheetMaster->setCellValue($c, $v);
$sheetMaster->setCellValue('A16', 'Contoh / Default:');
$sheetMaster->setCellValue('B16', 'Ditampilkan (On)');
$sheetMaster->setCellValue('C16', 'HASIBUAN OUTDOOR 2026');
$sheetMaster->setCellValue('D16', 'THE ARCHITECTURAL TEAK & ROPE');
$sheetMaster->setCellValue('E16', 'COLLECTION');
$sheetMaster->setCellValue('F16', 'Vitruvian Balance, Enduring Proportion & Master Craftsmanship from Jepara');
$sheetMaster->setCellValue('G16', 'Architectural Teak Lounge');
$sheetMaster->setCellValue('H16', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c');
$sheetMaster->setCellValue('I16', 'image');

$sheetMaster->setCellValue('A17', 'ISIAN KLIEN:');
$sheetMaster->setCellValue('B17', '');
$sheetMaster->setCellValue('C17', '');
$sheetMaster->setCellValue('D17', '');
$sheetMaster->setCellValue('E17', '');
$sheetMaster->setCellValue('F17', '');
$sheetMaster->setCellValue('G17', '');
$sheetMaster->setCellValue('H17', '');
$sheetMaster->setCellValue('I17', '');
applyTableStyling($sheetMaster, 'A', 'I', 15, 16, 17);

// Section 4 in Master: Brand Manifesto
$sheetMaster->mergeCells('A19:I19');
$sheetMaster->setCellValue('A19', 'BAGIAN: ARCHITECTURAL MANIFESTO / BRAND PHILOSOPHY');
$sheetMaster->getStyle('A19')->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetMaster->getStyle('A19')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetMaster->getRowDimension(19)->setRowHeight(26);

$manHeaders = [
    'A20' => 'TIPE BARIS',
    'B20' => "STATUS TAMPIL\n(On / Off)",
    'C20' => "BADGE SUB-JUDUL",
    'D20' => "KUTIPAN UTAMA (QUOTE)",
    'E20' => "DESKRIPSI LENGKAP FILOSOFI BRAND",
    'F20' => "-",
    'G20' => "-",
    'H20' => "-",
    'I20' => "-",
];
foreach ($manHeaders as $c => $v) $sheetMaster->setCellValue($c, $v);
$sheetMaster->setCellValue('A21', 'Contoh / Default:');
$sheetMaster->setCellValue('B21', 'Ditampilkan (On)');
$sheetMaster->setCellValue('C21', 'THE VITRUVIAN PRINCIPLES');
$sheetMaster->setCellValue('D21', '“There are pieces that furnish a space, and pieces that define it.”');
$sheetMaster->setCellValue('E21', 'Balance, Symmetry and Perfect Proportion. We curate collections conceived by master designers and brought to life by generational artisans in central Java.');
$sheetMaster->setCellValue('F21', '');
$sheetMaster->setCellValue('G21', '');
$sheetMaster->setCellValue('H21', '');
$sheetMaster->setCellValue('I21', '');

$sheetMaster->setCellValue('A22', 'ISIAN KLIEN:');
$sheetMaster->setCellValue('B22', '');
$sheetMaster->setCellValue('C22', '');
$sheetMaster->setCellValue('D22', '');
$sheetMaster->setCellValue('E22', '');
$sheetMaster->setCellValue('F22', '');
$sheetMaster->setCellValue('G22', '');
$sheetMaster->setCellValue('H22', '');
$sheetMaster->setCellValue('I22', '');
applyTableStyling($sheetMaster, 'A', 'I', 20, 21, 22);

// Section 5 in Master: 3 Pilar Nilai
$sheetMaster->mergeCells('A24:I24');
$sheetMaster->setCellValue('A24', 'BAGIAN: VITRUVIAN VALUES & COMMITMENTS (3 PILAR NILAI BRAND)');
$sheetMaster->getStyle('A24')->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetMaster->getStyle('A24')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetMaster->getRowDimension(24)->setRowHeight(26);

$valHeaders = [
    'A25' => 'TIPE BARIS',
    'B25' => "HEADER BADGE\nSUB-JUDUL",
    'C25' => "HEADER JUDUL\nUTAMA",
    'D25' => "PILAR 1\n(Judul)",
    'E25' => "PILAR 1\n(Deskripsi)",
    'F25' => "PILAR 2\n(Judul)",
    'G25' => "PILAR 2\n(Deskripsi)",
    'H25' => "PILAR 3\n(Judul)",
    'I25' => "PILAR 3\n(Deskripsi)",
];
foreach ($valHeaders as $c => $v) $sheetMaster->setCellValue($c, $v);
$sheetMaster->setCellValue('A26', 'Contoh / Default:');
$sheetMaster->setCellValue('B26', 'OUR PHILOSOPHY');
$sheetMaster->setCellValue('C26', 'VITRUVIAN VALUES & COMMITMENTS');
$sheetMaster->setCellValue('D26', 'SOLID INDONESIAN TEAK');
$sheetMaster->setCellValue('E26', 'Sustainably harvested Blora teak, aged and kiln-dried with exceptional natural oil content for enduring structural resilience.');
$sheetMaster->setCellValue('F26', 'ALL-WEATHER ARTISANAL WEAVE');
$sheetMaster->setCellValue('G26', 'Hand-woven by generational masters of Cirebon using high-density synthetic fibers engineered to resist UV, moisture, and sea salt.');
$sheetMaster->setCellValue('H26', 'ARCHITECTURAL SCALE & PROPORTION');
$sheetMaster->setCellValue('I26', 'Engineered for monumental spaces with classical Vitruvian balance, seamless joins, and export-grade structural warranties.');

$sheetMaster->setCellValue('A27', 'ISIAN KLIEN:');
$sheetMaster->setCellValue('B27', '');
$sheetMaster->setCellValue('C27', '');
$sheetMaster->setCellValue('D27', '');
$sheetMaster->setCellValue('E27', '');
$sheetMaster->setCellValue('F27', '');
$sheetMaster->setCellValue('G27', '');
$sheetMaster->setCellValue('H27', '');
$sheetMaster->setCellValue('I27', '');
applyTableStyling($sheetMaster, 'A', 'I', 25, 26, 27);

// Set Column Widths for SheetMaster
$sheetMaster->getColumnDimension('A')->setWidth(18);
$sheetMaster->getColumnDimension('B')->setWidth(26);
$sheetMaster->getColumnDimension('C')->setWidth(34);
$sheetMaster->getColumnDimension('D')->setWidth(28);
$sheetMaster->getColumnDimension('E')->setWidth(34);
$sheetMaster->getColumnDimension('F')->setWidth(34);
$sheetMaster->getColumnDimension('G')->setWidth(26);
$sheetMaster->getColumnDimension('H')->setWidth(34);
$sheetMaster->getColumnDimension('I')->setWidth(36);
$sheetMaster->freezePane('A5');


// ========================================================
// SHEET 2: CAROUSEL BANNERS
// ========================================================
$sheetCarousel = $spreadsheet->createSheet();
$sheetCarousel->setTitle('2. Carousel Banners');

$sheetCarousel->mergeCells('A1:F1');
$sheetCarousel->setCellValue('A1', 'LOOKBOOK CAROUSEL BANNERS (FULL-BLEED MONUMENTAL HERO)');
$sheetCarousel->getStyle('A1')->getFont()->setBold(true)->setSize(14)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetCarousel->getStyle('A1')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF18181B');
$sheetCarousel->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER);
$sheetCarousel->getRowDimension(1)->setRowHeight(35);

$carHeaders = [
    'A2' => 'SLIDE #',
    'B2' => "FILE ATAU LINK MEDIA\n(Foto / Video URL)",
    'C2' => "TIPE MEDIA\n(image / video)",
    'D2' => "LINK TUJUAN TOMBOL\n(URL Klik)",
    'E2' => "URUTAN\n(Sort Order)",
    'F2' => "ISIAN KLIEN / CATATAN KHUSUS",
];
foreach ($carHeaders as $c => $v) $sheetCarousel->setCellValue($c, $v);
$sheetCarousel->getStyle('A2:F2')->applyFromArray($darkHeaderStyle);
$sheetCarousel->getStyle('F2')->applyFromArray($amberHeaderStyle);
$sheetCarousel->getRowDimension(2)->setRowHeight(30);

$carouselItems = [
    ['Slide 1', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', 'image', '/shop/products?filter[category]=collections', '1', ''],
    ['Slide 2', 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0', 'image', '/shop/products?filter[category]=chairs', '2', ''],
    ['Slide 3', 'https://images.unsplash.com/photo-1617806118233-18e1de247200', 'image', '/shop/products?filter[category]=dining-sets', '3', ''],
    ['Slide 4', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750', 'image', '/shop/products?filter[category]=sun-loungers', '4', ''],
    ['Slide 5 (Baru)', '(Bisa tambahkan link/file gambar ke-5)', 'image', '/shop/products', '5', ''],
    ['Slide 6 (Baru)', '(Bisa tambahkan link/file gambar ke-6)', 'image', '/shop/products', '6', ''],
];

$r = 3;
foreach ($carouselItems as $item) {
    $sheetCarousel->setCellValue("A{$r}", $item[0]);
    $sheetCarousel->setCellValue("B{$r}", $item[1]);
    $sheetCarousel->setCellValue("C{$r}", $item[2]);
    $sheetCarousel->setCellValue("D{$r}", $item[3]);
    $sheetCarousel->setCellValue("E{$r}", $item[4]);
    $sheetCarousel->setCellValue("F{$r}", $item[5]);

    $sheetCarousel->getStyle("A{$r}:E{$r}")->applyFromArray($exampleRowStyle);
    $sheetCarousel->getStyle("F{$r}")->applyFromArray($clientInputStyle);
    $sheetCarousel->getStyle("A{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetCarousel->getStyle("C{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetCarousel->getStyle("E{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetCarousel->getRowDimension($r)->setRowHeight(36);
    $r++;
}

$sheetCarousel->getColumnDimension('A')->setWidth(14);
$sheetCarousel->getColumnDimension('B')->setWidth(50);
$sheetCarousel->getColumnDimension('C')->setWidth(16);
$sheetCarousel->getColumnDimension('D')->setWidth(40);
$sheetCarousel->getColumnDimension('E')->setWidth(12);
$sheetCarousel->getColumnDimension('F')->setWidth(46);
$sheetCarousel->freezePane('A3');


// ========================================================
// SHEET 3: ARTISANAL CRAFTSMANSHIP
// ========================================================
$sheetCraft = $spreadsheet->createSheet();
$sheetCraft->setTitle('3. Craftsmanship Showcase');

$sheetCraft->mergeCells('A1:G1');
$sheetCraft->setCellValue('A1', 'ARTISANAL CRAFTSMANSHIP SHOWCASE (2-ROW VISUAL STORYTELLING)');
$sheetCraft->getStyle('A1')->getFont()->setBold(true)->setSize(14)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetCraft->getStyle('A1')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF18181B');
$sheetCraft->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER);
$sheetCraft->getRowDimension(1)->setRowHeight(35);

$craftHeaders = [
    'A2' => 'BARIS',
    'B2' => 'JUDUL BARIS (FOKUS MATERIAL)',
    'C2' => 'DESKRIPSI NARASI PENGERJAAN',
    'D2' => "FOTO SLIDER 1\n(Rasio 4:3)",
    'E2' => "FOTO SLIDER 2\n(Rasio 4:3)",
    'F2' => "FOTO SLIDER 3\n(Rasio 4:3)",
    'G2' => "ISIAN KLIEN / CATATAN REVISI",
];
foreach ($craftHeaders as $c => $v) $sheetCraft->setCellValue($c, $v);
$sheetCraft->getStyle('A2:G2')->applyFromArray($darkHeaderStyle);
$sheetCraft->getStyle('G2')->applyFromArray($amberHeaderStyle);
$sheetCraft->getRowDimension(2)->setRowHeight(30);

$craftRows = [
    [
        'Row 1 (Anyaman)',
        'HANDCRAFTED ALL-WEATHER WEAVING',
        'Traditional hand-weaving techniques passed through generations of master artisans form the soul of our furniture. Woven over rust-proof aluminum frameworks, each strand is engineered to withstand tropical rain, UV exposure, and coastal breezes while offering enduring tactile warmth.',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7',
        'https://images.unsplash.com/photo-1538688525198-9b88f6f53126',
        'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
        ''
    ],
    [
        'Row 2 (Kayu Jati)',
        'GRADE-A CERTIFIED SUSTAINABLE TEAK',
        'Sourced exclusively from responsibly managed Indonesian plantations, our premium teak wood is rich in natural protective oils. It offers supreme structural density and resilience against weather elements, gracefully aging into an iconic silvery-grey patina over decades.',
        'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09',
        'https://images.unsplash.com/photo-1448375240586-882707db888b',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f',
        ''
    ],
];

$r = 3;
foreach ($craftRows as $item) {
    $sheetCraft->setCellValue("A{$r}", $item[0]);
    $sheetCraft->setCellValue("B{$r}", $item[1]);
    $sheetCraft->setCellValue("C{$r}", $item[2]);
    $sheetCraft->setCellValue("D{$r}", $item[3]);
    $sheetCraft->setCellValue("E{$r}", $item[4]);
    $sheetCraft->setCellValue("F{$r}", $item[5]);
    $sheetCraft->setCellValue("G{$r}", $item[6]);

    $sheetCraft->getStyle("A{$r}:F{$r}")->applyFromArray($exampleRowStyle);
    $sheetCraft->getStyle("G{$r}")->applyFromArray($clientInputStyle);
    $sheetCraft->getStyle("A{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetCraft->getRowDimension($r)->setRowHeight(58);
    $r++;
}

$sheetCraft->getColumnDimension('A')->setWidth(18);
$sheetCraft->getColumnDimension('B')->setWidth(34);
$sheetCraft->getColumnDimension('C')->setWidth(50);
$sheetCraft->getColumnDimension('D')->setWidth(34);
$sheetCraft->getColumnDimension('E')->setWidth(34);
$sheetCraft->getColumnDimension('F')->setWidth(34);
$sheetCraft->getColumnDimension('G')->setWidth(44);
$sheetCraft->freezePane('A3');


// ========================================================
// SHEET 4: PRESS LOGOS & SECTION STATUS
// ========================================================
$sheetStatus = $spreadsheet->createSheet();
$sheetStatus->setTitle('4. Liputan Media & Status Fitur');

$sheetStatus->mergeCells('A1:D1');
$sheetStatus->setCellValue('A1', 'DAFTAR LIPUTAN MEDIA (PRESS LOGOS) & STATUS VISIBILITAS FITUR');
$sheetStatus->getStyle('A1')->getFont()->setBold(true)->setSize(14)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetStatus->getStyle('A1')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF18181B');
$sheetStatus->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER);
$sheetStatus->getRowDimension(1)->setRowHeight(35);

// Press Logos Table
$sheetStatus->mergeCells('A3:D3');
$sheetStatus->setCellValue('A3', 'LIPUTAN MEDIA & PRESS BADGES');
$sheetStatus->getStyle('A3')->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetStatus->getStyle('A3')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetStatus->getRowDimension(3)->setRowHeight(24);

$pHeaders = ['A4' => 'NO.', 'B4' => 'NAMA MEDIA / PUBLIKASI', 'C4' => 'FILE / LINK LOGO', 'D4' => 'ISIAN KLIEN'];
foreach ($pHeaders as $c => $v) $sheetStatus->setCellValue($c, $v);
$sheetStatus->getStyle('A4:D4')->applyFromArray($darkHeaderStyle);
$sheetStatus->getStyle('D4')->applyFromArray($amberHeaderStyle);

$pressItems = [
    ['1', 'ARCHITECTURAL DIGEST', '(Teks / Logo SVG transparan)', ''],
    ['2', 'ELLE DECOR', '(Teks / Logo SVG transparan)', ''],
    ['3', 'WALLPAPER*', '(Teks / Logo SVG transparan)', ''],
    ['4', 'DEZEEN', '(Teks / Logo SVG transparan)', ''],
    ['5', 'VOGUE LIVING', '(Teks / Logo SVG transparan)', ''],
    ['6', 'THE LOCAL PROJECT', '(Teks / Logo SVG transparan)', ''],
];

$r = 5;
foreach ($pressItems as $item) {
    $sheetStatus->setCellValue("A{$r}", $item[0]);
    $sheetStatus->setCellValue("B{$r}", $item[1]);
    $sheetStatus->setCellValue("C{$r}", $item[2]);
    $sheetStatus->setCellValue("D{$r}", $item[3]);
    $sheetStatus->getStyle("A{$r}:C{$r}")->applyFromArray($exampleRowStyle);
    $sheetStatus->getStyle("D{$r}")->applyFromArray($clientInputStyle);
    $sheetStatus->getStyle("A{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetStatus->getRowDimension($r)->setRowHeight(28);
    $r++;
}

// Section Visibility Table
$r += 2;
$sheetStatus->mergeCells("A{$r}:D{$r}");
$sheetStatus->setCellValue("A{$r}", 'STATUS VISIBILITAS BAGIAN BERANDA (ON / OFF SWITCH)');
$sheetStatus->getStyle("A{$r}")->getFont()->setBold(true)->setSize(11)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetStatus->getStyle("A{$r}")->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF334155');
$sheetStatus->getRowDimension($r)->setRowHeight(24);
$r++;

$sHeaders = ['A'.$r => 'NO.', 'B'.$r => 'NAMA BAGIAN / FITUR', 'C'.$r => 'STATUS DEFAULT', 'D'.$r => 'PILIHAN KLIEN (Tampilkan / Sembunyikan)'];
foreach ($sHeaders as $c => $v) $sheetStatus->setCellValue($c, $v);
$sheetStatus->getStyle("A{$r}:D{$r}")->applyFromArray($darkHeaderStyle);
$sheetStatus->getStyle("D{$r}")->applyFromArray($amberHeaderStyle);
$r++;

$visibilities = [
    ['1', 'Lookbook Carousel Banners', 'Ditampilkan (On)', ''],
    ['2', 'Hero Alternatif Single Banner', 'Ditampilkan (On)', ''],
    ['3', 'Trust / Press Badges & Media Coverage', 'Ditampilkan (On)', ''],
    ['4', 'Categories Gallery (Vitruvian Gallery)', 'Ditampilkan (On)', ''],
    ['5', 'Featured Products Showcase', 'Ditampilkan (On)', ''],
    ['6', 'Architectural Manifesto / Brand Philosophy', 'Ditampilkan (On)', ''],
    ['7', 'Vitruvian Values & Commitments (3 Pilar)', 'Ditampilkan (On)', ''],
    ['8', 'Artisanal Craftsmanship Showcase', 'Ditampilkan (On)', ''],
    ['9', 'Testimonials & Press Accolades', 'Ditampilkan (On)', ''],
    ['10', 'Architectural Articles & Journal', 'Ditampilkan (On)', ''],
    ['11', 'VIP Newsletter Signup', 'Ditampilkan (On)', ''],
    ['12', '3D Catalog Flipbook Modal', 'Ditampilkan (On)', ''],
];

foreach ($visibilities as $v) {
    $sheetStatus->setCellValue("A{$r}", $v[0]);
    $sheetStatus->setCellValue("B{$r}", $v[1]);
    $sheetStatus->setCellValue("C{$r}", $v[2]);
    $sheetStatus->setCellValue("D{$r}", $v[3]);
    $sheetStatus->getStyle("A{$r}:C{$r}")->applyFromArray($exampleRowStyle);
    $sheetStatus->getStyle("D{$r}")->applyFromArray($clientInputStyle);
    $sheetStatus->getStyle("A{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetStatus->getStyle("C{$r}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetStatus->getRowDimension($r)->setRowHeight(28);
    $r++;
}

$sheetStatus->getColumnDimension('A')->setWidth(8);
$sheetStatus->getColumnDimension('B')->setWidth(38);
$sheetStatus->getColumnDimension('C')->setWidth(30);
$sheetStatus->getColumnDimension('D')->setWidth(45);


// ========================================================
// SHEET 5: PANDUAN UKURAN & SPESIFIKASI MEDIA
// ========================================================
$sheetGuide = $spreadsheet->createSheet();
$sheetGuide->setTitle('5. Panduan Dimensi Media');

$sheetGuide->mergeCells('A1:E1');
$sheetGuide->setCellValue('A1', 'PANDUAN SPESIFIKASI & DIMENSI MEDIA UNTUK DESAINER / FOTOGRAFER');
$sheetGuide->getStyle('A1')->getFont()->setBold(true)->setSize(14)->setColor(new \PhpOffice\PhpSpreadsheet\Style\Color('FFFFFF'));
$sheetGuide->getStyle('A1')->getFill()->setFillType(Fill::FILL_SOLID)->getStartColor()->setARGB('FF18181B');
$sheetGuide->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER)->setVertical(Alignment::VERTICAL_CENTER);
$sheetGuide->getRowDimension(1)->setRowHeight(35);

$guideHeaders = [
    'A2' => 'NO.',
    'B2' => 'NAMA BAGIAN / MEDIA',
    'C2' => 'RASIO ASPEK',
    'D2' => 'DIMENSI MINIMAL (PIXEL)',
    'E2' => 'FORMAT & CATATAN PENTING',
];
foreach ($guideHeaders as $cell => $text) $sheetGuide->setCellValue($cell, $text);
$sheetGuide->getStyle('A2:E2')->applyFromArray($darkHeaderStyle);
$sheetGuide->getRowDimension(2)->setRowHeight(28);

$guidelines = [
    ['1', 'Logo Utama Website (Header & Footer)', 'Lanskap Bebas', '400 × 120 px', 'PNG transparan atau SVG. Hindari background warna solid agar bersih di navbar.'],
    ['2', 'Carousel Banners (Full-Bleed Hero)', '16:9 atau 21:9', '2400 × 1200 px (Lanskap)', 'JPG/WEBP resolusi tajam (maks. 15MB) atau Video MP4 (maks. 50MB, tanpa audio/mute autoplay).'],
    ['3', 'Hero Alternatif (Single Hero Banner)', '16:9', '1920 × 1080 px (Lanskap)', 'JPG/WEBP resolusi tajam atau Video MP4 (maks. 50MB).'],
    ['4', 'Logo Media / Liputan Pers (Press Logos)', '3:1 atau 4:1', '400 × 100 px', 'PNG transparan atau SVG monokrom (hitam/putih/abu-abu).'],
    ['5', 'Categories Gallery - Grand Showcase Banner', '21:9 atau 16:7', '2400 × 1000 px', 'JPG/WEBP lanskap horizontal. Titik fokus objek berada di tengah atau kanan gambar.'],
    ['6', 'Categories Gallery - Dual Showcase (Top 2)', '4:3', '1600 × 1200 px', 'JPG/WEBP. Foto produk/kategori furnitur resolusi tinggi dalam ruang arsitektural.'],
    ['7', 'Categories Gallery - Grid Triptych (3 Kolom)', '4:3', '1200 × 900 px', 'JPG/WEBP. Foto furnitur outdoor/indoor dengan komposisi seimbang.'],
    ['8', 'Craftsmanship - Row 1 Slider Anyaman (3 Foto)', '4:3', '800 × 600 px (min. 1200×900 px)', 'JPG/WEBP. Foto close-up tekstur anyaman tangan, workshop, dan detail material.'],
    ['9', 'Craftsmanship - Row 2 Slider Kayu Jati (3 Foto)', '4:3', '800 × 600 px (min. 1200×900 px)', 'JPG/WEBP. Foto kayu jati solid, perkebunan lestari, dan sambungan konstruksi purus.'],
    ['10', 'Background Khusus Per Section (Opsional)', 'Bebas / Lanskap', '1920 × 1080 px', 'Digunakan jika klien ingin background tekstur semen, batu alam, atau foto arsitektur lembut.'],
];

$guideRow = 3;
foreach ($guidelines as $row) {
    $sheetGuide->setCellValue("A{$guideRow}", $row[0]);
    $sheetGuide->setCellValue("B{$guideRow}", $row[1]);
    $sheetGuide->setCellValue("C{$guideRow}", $row[2]);
    $sheetGuide->setCellValue("D{$guideRow}", $row[3]);
    $sheetGuide->setCellValue("E{$guideRow}", $row[4]);

    $sheetGuide->getStyle("A{$guideRow}:E{$guideRow}")->applyFromArray($exampleRowStyle);
    $sheetGuide->getStyle("A{$guideRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetGuide->getStyle("C{$guideRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetGuide->getStyle("D{$guideRow}")->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
    $sheetGuide->getRowDimension($guideRow)->setRowHeight(30);
    $guideRow++;
}

$sheetGuide->getColumnDimension('A')->setWidth(7);
$sheetGuide->getColumnDimension('B')->setWidth(35);
$sheetGuide->getColumnDimension('C')->setWidth(20);
$sheetGuide->getColumnDimension('D')->setWidth(28);
$sheetGuide->getColumnDimension('E')->setWidth(55);
$sheetGuide->freezePane('A3');

// Activate first sheet
$spreadsheet->setActiveSheetIndex(0);

// Save files
$workspaceDir = dirname(__DIR__);
$outputFilePath = $workspaceDir . '/FORM_KONTEN_HOMEPAGE_HASIBUAN_DESIGN.xlsx';
$publicDownloadsDir = $workspaceDir . '/public/downloads';

if (!is_dir($publicDownloadsDir)) {
    mkdir($publicDownloadsDir, 0755, true);
}
$publicFilePath = $publicDownloadsDir . '/FORM_KONTEN_HOMEPAGE_HASIBUAN_DESIGN.xlsx';

$writer = new Xlsx($spreadsheet);
$writer->save($outputFilePath);
$writer->save($publicFilePath);

echo "SUCCESS: Saved to {$outputFilePath} and {$publicFilePath}\n";
