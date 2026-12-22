"""Digitize author-provided Minarol plates, not an administrative GIS map.
Coordinates are in the original 1536x1152 art. Approximate, editable outlines.
Generate using Python 3 + numpy + scipy + Pillow + contourpy.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
import contourpy

ROOT=Path(__file__).resolve().parents[2]
W,H=1536,1152
def pts(s):
    return [list(map(int,p.split(','))) for p in s.split()]
def rec(id,name,kind,anchor,desc,outline,*,facts=None,regional=False,extra=None,label=None):
    r=dict(id=id,name=name,kind=kind,anchor=anchor,description=desc,sourceRings=[pts(outline)]+[pts(x) for x in (extra or [])])
    if facts:r['facts']=facts
    if regional:r['regional']=True
    if label:r['labelHit']=label
    return r
# The hand-traced coastline is common to the supplied plates. Smaller detached islands are separately traced.
main=pts('372,119 385,100 399,105 402,93 416,91 408,78 427,66 441,48 466,39 483,51 500,45 519,59 513,76 543,94 548,88 572,85 558,106 588,110 609,98 603,79 622,70 648,67 664,55 688,66 715,55 730,66 753,74 766,91 795,101 821,103 845,112 871,88 892,101 909,105 915,126 932,125 945,126 937,148 956,169 979,154 998,136 1023,145 1025,136 1046,148 1051,121 1078,103 1097,104 1115,82 1130,78 1154,99 1177,96 1193,103 1212,91 1236,100 1255,101 1283,115 1299,149 1284,155 1300,174 1292,184 1310,196 1325,184 1330,170 1351,168 1367,187 1368,202 1384,206 1407,220 1419,236 1424,260 1413,271 1438,285 1440,282 1459,302 1444,317 1420,325 1420,344 1405,351 1408,370 1385,371 1370,358 1359,372 1367,394 1391,405 1411,419 1442,439 1453,444 1479,462 1494,481 1482,498 1477,510 1453,510 1433,491 1420,518 1412,531 1405,552 1418,562 1405,576 1401,595 1379,602 1384,619 1361,631 1360,654 1372,679 1383,699 1400,719 1421,732 1445,756 1441,773 1428,787 1409,776 1394,795 1377,797 1360,816 1344,825 1354,844 1340,855 1328,838 1311,836 1296,856 1303,874 1282,891 1284,905 1261,925 1234,945 1207,940 1183,929 1173,914 1152,910 1145,895 1116,899 1090,894 1077,877 1089,850 1073,838 1059,829 1043,818 1020,832 1036,842 1014,857 990,867 966,883 951,900 931,902 933,922 960,931 974,946 992,957 999,974 973,991 948,988 921,1005 899,1017 892,1037 869,1051 846,1070 821,1080 808,1075 819,1051 804,1041 820,1027 806,1004 796,978 785,964 767,968 750,953 746,935 716,918 702,926 692,944 673,954 647,963 625,954 603,944 581,935 565,944 537,945 520,941 501,930 481,918 460,904 445,900 416,900 396,904 379,891 361,904 347,920 329,934 304,949 287,950 265,967 247,975 217,985 189,999 155,1002 147,993 153,976 172,961 183,938 164,945 140,947 114,952 100,946 89,932 103,913 112,887 143,868 121,854 126,841 145,817 164,800 183,782 205,766 218,744 230,728 248,719 262,723 250,744 282,751 303,741 320,746 337,728 357,713 377,703 400,686 431,681 454,687 465,696 438,708 459,722 479,726 483,736 462,749 489,751 514,741 530,745 559,733 588,746 610,738 636,749 659,733 695,717 714,703 736,707 758,695 784,720 815,716 829,700 813,691 830,676 839,666 813,669 787,659 768,658 787,645 812,628 792,612 766,619 746,617 741,606 762,589 772,573 783,549 767,534 751,532 733,543 710,560 692,584 678,586 661,579 642,573 628,564 612,571 586,569 576,559 555,561 532,565 506,561 494,580 505,592 500,607 478,629 451,635 426,623 408,627 389,638 376,645 359,653 343,668 317,666 293,688 267,682 253,671 229,679 207,663 185,658 164,640 173,624 153,617 157,599 131,608 110,618 99,608 111,584 132,578 143,564 167,560 174,547 166,538 186,523 209,511 237,505 246,486 228,482 244,466 270,454 259,438 272,428 267,417 239,422 219,403 218,389 199,399 178,414 164,426 153,415 167,397 182,381 199,369 209,356 230,346 244,336 251,313 275,317 292,300 290,279 309,266 303,250 325,239 317,221 342,215 326,199 345,185 362,179 375,169 360,159 377,147 385,132')
# Broader cells have intentional shared edges; unassigned land inside silhouette is assigned to nearest traced cell.
G=[]
G.append(rec('frost-north','Mroźna Północ','Krainy północne',[755,125],'Najdalej na północ wysunięte ziemie Minarolu, z zaśnieżonymi pasmami i skalistym wybrzeżem Morza Lodowego.','350,25 1320,25 1320,205 1200,195 1105,185 1000,192 919,208 846,190 790,185 742,166 687,162 641,165 594,155 552,165 503,155 448,164 392,160',facts={'Krajobraz':'Śnieg, góry i lodowe wybrzeża','Akwen':'Morze Lodowe'}))
G.append(rec('iron-mountains','Góry Żelazne','Pasmo górskie',[602,205],'Górskie pasmo południowo od Mroźnej Północy, oddzielające ją od lasów i równin Żelaznej Północy.','345,164 448,164 503,155 552,165 594,155 641,165 687,162 742,166 790,185 846,190 830,234 794,267 748,279 700,250 650,238 601,269 557,257 507,235 456,220 412,219 366,230 329,220',facts={'Krajobraz':'Wysokie góry','Sąsiedztwo':'Mroźna Północ, Żelazna Północ, Wielki Las Avaru'}))
G.append(rec('iron-north','Żelazna Północ','Wyżyny i równiny',[630,309],'Otwarty obszar u podnóża Gór Żelaznych, między lasami Avaru a Górami Koronnymi.','507,235 557,257 601,269 650,238 700,250 748,279 716,316 695,353 658,374 608,388 562,375 527,352 516,312 512,269',facts={'Krajobraz':'Równiny i przedgórza','Rzeka':'Arel'}))
G.append(rec('northeast-highlands','Północno-Wschodnie Wyżyny','Wyżyny',[1032,255],'Rozległe wyżyny na wschód od Gór Koronnych, przechodzące ku północy w śnieżne góry.','846,190 919,208 1000,192 1105,185 1200,195 1320,205 1305,266 1220,278 1140,292 1088,321 990,346 933,343 903,333 865,288 830,234',facts={'Krajobraz':'Wysoczyzny, lasy, przedgórza','Wody':'Nereł, Jezioro Lodowe'}))
G.append(rec('north-forest','Las Północny','Kraina leśna',[1273,328],'Zalesione ziemie przy północno-wschodnim wybrzeżu, nieopodal Jeziora Lodowego.','1088,321 1140,292 1220,278 1305,266 1320,205 1498,205 1498,415 1415,426 1344,415 1291,410 1243,403 1187,395 1128,373 1078,350',facts={'Krajobraz':'Rozległe lasy i wybrzeże','Jezioro':'Jezioro Lodowe'}))
G.append(rec('avaru-forest','Wielki Las Avaru','Kraina leśna',[404,300],'Największy kompleks leśny zachodniej części kontynentu. W jego obrębie leży Srebrne Jezioro.','195,229 329,220 366,230 412,219 456,220 507,235 512,269 516,312 527,352 562,375 554,397 498,422 447,433 388,425 322,446 280,434 230,416 195,398',facts={'Krajobraz':'Gęste lasy','Jezioro':'Srebrne Jezioro'}))
G.append(rec('western-lowlands','Niziny Zachodnie','Niziny',[454,465],'Rozległe niziny na południe od Avaru. Rzeka Arel odprowadza wody ku zachodniemu wybrzeżu.','85,434 230,416 280,434 322,446 388,425 447,433 498,422 554,397 562,375 608,388 573,421 558,451 546,486 521,515 506,546 490,575 505,607 478,629 410,663 267,703 85,703',facts={'Krajobraz':'Równiny, wzgórza i pola','Rzeka':'Arel'}))
G.append(rec('crown-valley','Dolina Koronna','Dolina rzeczna',[640,471],'Kraina startowa kampanii w Valden. Na wschodnim brzegu Nyry leży Brzezina, a na zachodnim Miasto 1. Skalisty Przesmyk znajduje się między rzeką a Górami Koronnymi.','608,388 658,374 695,353 716,358 747,380 768,412 781,439 802,467 798,494 815,518 790,551 770,576 734,590 690,595 630,584 575,578 520,580 490,575 506,546 521,515 546,486 558,451 573,421',facts={'Państwo':'Valden','Wody':'Nyra, Jezioro Koronne','Lokacje':'Skalisty Przesmyk, Brzezina, Miasto 1'},regional=True))
G.append(rec('crown-mountains','Góry Koronne','Pasmo górskie',[872,399],'Centralne pasmo górskie Minarolu, między Doliną Koronną a stepami wschodnimi. U zachodnich podnóży znajduje się Skalisty Przesmyk.','748,279 794,267 830,234 865,288 903,333 933,343 948,375 986,411 1006,453 1051,512 1090,560 1093,602 1058,624 1015,610 971,599 925,573 879,557 840,544 815,518 798,494 802,467 781,439 768,412 747,380 716,358 695,353 716,316',facts={'Krajobraz':'Górskie grzbiety i przełęcze','Sąsiedztwo':'Dolina Koronna, Wielkie Stepy Wschodnie'}))
G.append(rec('eastern-steppes','Wielkie Stepy Wschodnie','Stepy',[1127,428],'Rozległe otwarte tereny po wschodniej stronie Gór Koronnych, z wodami Dori i Wielkiego Jeziora Wschodniego.','933,343 990,346 1088,321 1078,350 1128,373 1187,395 1243,403 1291,410 1344,415 1415,426 1499,415 1500,523 1406,545 1357,528 1298,535 1256,536 1210,547 1166,527 1113,520 1065,506 1016,480 1006,453 986,411 948,375',facts={'Krajobraz':'Stepy i otwarte równiny','Wody':'Dori, Wielkie Jezioro Wschodnie'}))
G.append(rec('eastern-lowlands','Niziny Wschodnie','Niziny',[1310,578],'Niziny nad dolnym biegiem Dori, rozciągające się ku Oceanowi Wschodniemu.','1051,512 1065,506 1113,520 1166,527 1210,547 1256,536 1298,535 1357,528 1406,545 1500,523 1450,650 1379,650 1321,630 1252,621 1192,615 1143,598 1093,602 1090,560',facts={'Krajobraz':'Niziny rzeczne i nadmorskie','Rzeka':'Dori'}))
G.append(rec('red-mountains','Góry Czerwone','Pasmo górskie',[1138,669],'Czerwone grzbiety górskie w południowo-wschodniej części Minarolu, między nizinami a płaskowyżem.','971,599 1015,610 1058,624 1093,602 1143,598 1192,615 1252,621 1321,630 1379,650 1447,728 1375,750 1300,725 1228,720 1160,731 1106,716 1055,715 1012,701 977,685 956,656',facts={'Krajobraz':'Skaliste pasma górskie','Sąsiedztwo':'Niziny Wschodnie, Płaskowyż Południowo-Wschodni'}))
G.append(rec('southeast-plateau','Południowo-Wschodnie Płaskowyże','Płaskowyże',[1213,756],'Wyniesione, skaliste ziemie południowo-wschodniego wybrzeża. Na północ od nich ciągną się Góry Czerwone.','977,685 1012,701 1055,715 1106,716 1160,731 1228,720 1300,725 1375,750 1447,728 1500,850 1500,950 1080,964 1010,866 1028,814 1007,775 979,751',facts={'Krajobraz':'Płaskowyże i klify','Wybrzeże':'Ocean Wschodni i Morze Południowe'}))
G.append(rec('crown-coast','Wybrzeża Morza Koronnego','Kraina nadmorska',[628,768],'Ziemie położone wokół południowego i wschodniego brzegu Morza Koronnego, z zatokami oraz ujściem Sarvenu.','387,685 752,676 742,604 770,576 790,551 815,518 840,544 879,557 925,573 971,599 956,656 977,685 979,751 1007,775 1028,814 973,806 922,799 855,813 792,792 734,804 676,791 624,797 559,797 495,800 441,784 392,772',facts={'Akwen':'Morze Koronne','Rzeka':'Sarven'}))
G.append(rec('western-peninsula','Półwysep Zachodni','Półwysep',[290,824],'Zachodni półwysep oddzielający Morze Koronne od Oceanu Zachodniego, z urozmaiconą linią brzegową.','65,695 387,685 392,772 441,784 413,827 370,850 373,880 347,922 305,960 170,1020 65,1020',facts={'Krajobraz':'Wybrzeża, lasy i wzgórza','Akweny':'Ocean Zachodni, Morze Koronne'}))
G.append(rec('emerald-forest','Szmaragdowy Las','Kraina leśna',[665,850],'Wielki obszar lasów na południe od Morza Koronnego, pomiędzy zachodnim i słonecznym półwyspem.','441,784 495,800 559,797 624,797 676,791 734,804 792,792 855,813 922,799 973,806 1028,814 1010,866 951,884 909,889 844,888 803,904 766,913 747,937 710,977 590,977 480,950 347,922 373,880 370,850 413,827',facts={'Krajobraz':'Gęste lasy południowe','Sąsiedztwo':'Wybrzeża Morza Koronnego, Półwysep Słoneczny'}))
G.append(rec('sun-peninsula','Półwysep Słoneczny','Półwysep',[865,942],'Półwysep skierowany ku Morzu Południowemu, na południowym skraju Szmaragdowego Lasu.','747,937 766,913 803,904 844,888 909,889 951,884 1027,908 1030,1100 745,1100',facts={'Krajobraz':'Południowy półwysep i zatoki','Akwen':'Morze Południowe'}))
# Archipelagos are multipart (not a single huge outline covering water). Labels are also hit targets, without additional marks.
G.append(rec('western-islands','Archipelag Zachodni','Archipelag',[127,474],'Rozproszone wyspy w Oceanie Zachodnim, na zachód od głównego lądu.','112,310 142,307 152,292 172,287 184,276 211,278 212,298 191,310 195,324 173,334 156,347 133,351 115,366 94,363 107,348 125,336 106,338',facts={'Akwen':'Ocean Zachodni','Krajobraz':'Wyspy i cieśniny'},extra=['80,382 88,376 93,388 86,400 76,396','49,449 59,441 65,451 58,465 47,468','45,480 54,472 59,487 50,495 40,490','55,508 66,507 74,522 61,532 51,525','103,530 123,525 137,534 146,538 131,547 111,548 102,542','127,397 140,385 151,393 146,411 136,423 121,420','39,405 48,396 58,402 51,416 40,419','205,454 222,446 235,452 221,466 201,473'],label=[65,448,180,499]))
G.append(rec('southern-islands','Archipelag Południowy','Archipelag',[546,1025],'Grupa wysp na południe od Szmaragdowego Lasu i na zachód od Półwyspu Słonecznego.','378,976 399,966 413,956 437,949 458,957 446,965 447,972 430,983 410,984 394,992 376,990',facts={'Akwen':'Morze Południowe','Krajobraz':'Wyspy i płytkie wody przybrzeżne'},extra=['638,1042 653,1026 673,1020 682,1005 701,1001 717,990 730,1006 721,1019 723,1036 702,1047 681,1057 654,1059','509,1069 528,1055 552,1050 573,1065 563,1077 537,1081 516,1077','429,1025 441,1017 457,1019 470,1031 458,1037 440,1032','471,1057 488,1053 506,1060 498,1068 479,1067','592,1077 607,1067 621,1069 610,1080','359,972 368,966 378,971 367,981'],label=[474,991,645,1043]))
P=[]
def pol(id,name,anchor,capital,desc,outline,*,regional=False,extra=None,label=None,kind='Państwo'):
    return rec(id,name,kind,anchor,desc,outline,facts={'Stolica wg mapy':capital} if capital else {'Status':'Obszar nazwany na mapie, status polityczny nieustalony'},regional=regional,extra=extra,label=label)
P.append(pol('norrgard','Norrgard',[456,185],'Wintergard','Północne państwo położone między Mroźną Północą, Avaru a Keldrakiem.','333,50 467,35 532,61 557,115 525,137 516,170 539,175 541,199 556,205 580,204 595,225 589,242 554,250 520,244 493,248 475,238 453,246 435,230 411,231 390,213 365,219 344,204 319,197'))
P.append(pol('keldrak','Królestwo Keldraku',[705,186],'Keldgar','Państwo górskie na północy kontynentu; graniczy z Norrgardem i Morgarem.','467,35 920,42 916,106 901,147 912,180 905,204 875,216 860,239 831,238 807,224 778,244 755,248 727,264 698,262 666,277 631,266 608,276 592,282 555,270 559,255 589,242 595,225 580,204 556,205 541,199 539,175 516,170 525,137 557,115 532,61'))
P.append(pol('morgar','Morgar',[1010,216],'Morgath','Państwo na północnym wschodzie, obejmujące obszary na wschód od Nerelu.','916,106 942,83 1188,64 1274,104 1241,155 1159,169 1141,187 1101,206 1098,244 1078,267 1063,285 1033,294 1012,310 980,315 958,300 930,294 903,295 891,280 869,282 856,265 869,245 860,239 875,216 905,204 912,180 901,147'))
P.append(pol('myrkvald','Przymierze Myrkvaldu',[1301,283],'Faelwyn','Państwo północno-wschodnie, obejmujące rozległe leśne ziemie nad Jeziorem Liravel.','1241,155 1274,104 1499,153 1499,407 1412,398 1383,403 1358,393 1363,371 1342,362 1328,374 1300,375 1283,387 1261,386 1230,373 1207,357 1183,355 1164,346 1130,333 1108,343 1083,328 1063,313 1063,285 1078,267 1098,244 1101,206 1141,187 1159,169'))
P.append(pol('avaru','Wielkie Królestwo Avaru',[410,325],'Liravel','Leśne królestwo zachodniego Minarolu, położone na południe od Norrgardu.','181,226 344,204 365,219 390,213 411,231 435,230 453,246 475,238 493,248 520,244 554,250 559,255 555,270 592,282 583,303 572,321 549,327 552,351 563,363 569,378 549,389 519,374 514,391 505,405 482,402 458,416 434,406 416,421 396,440 377,433 353,421 333,420 318,403 297,399 270,402 252,388 231,391 211,376 177,379'))
P.append(pol('khorun','Wolne Plemiona Khorunu',[652,322],'Urkhan','Ziemie plemienne między Avaru, Keldrakiem i centralnymi górami.','592,282 608,276 631,266 666,277 698,262 727,264 744,281 752,295 732,320 718,345 706,367 675,366 654,378 645,400 616,395 596,404 574,391 569,378 563,363 552,351 549,327 572,321 583,303'))
P.append(pol('khargan','Wielkie Imperium Kharganu',[1153,439],'Khangar','Wielkie imperium rozciągające się na wschodnich stepach, m.in. nad rzeką Dorn i Jeziorem Isvar.','869,245 869,282 891,280 903,295 930,294 958,300 980,315 1012,310 1033,294 1063,285 1063,313 1083,328 1108,343 1130,333 1164,346 1183,355 1207,357 1230,373 1261,386 1283,387 1300,375 1328,374 1342,362 1363,371 1358,393 1383,403 1412,398 1499,407 1505,467 1470,461 1430,466 1424,499 1389,507 1369,528 1332,550 1307,568 1300,593 1285,608 1300,644 1272,644 1246,635 1225,648 1208,632 1190,638 1159,623 1123,627 1089,615 1058,595 1038,571 1013,548 987,531 958,519 940,487 928,466 902,448 877,430 846,402 829,374 805,335 795,302 814,271 837,258'))
P.append(pol('kakat','Kakat',[640,425],None,'Obszar oznaczony jako Kakat na mapie politycznej, na północ od Valden, pomiędzy Aelvaris a Jeziorem Khorun.','574,391 596,404 616,395 645,400 654,378 675,366 706,367 739,371 764,384 775,400 795,411 804,435 778,448 748,442 735,459 708,471 677,457 656,471 633,454 616,448 600,466 584,464 580,478 556,486 534,482 540,458 554,441 562,422',kind='Obszar mapy'))
P.append(pol('aelvaris','Imperium Aelvaris',[458,458],'Aelthar','Państwo przy zachodnim odcinku Arelu, na zachód od Valden.','377,433 396,440 416,421 434,406 458,416 482,402 505,405 514,391 519,374 549,389 574,391 562,422 554,441 540,458 534,482 520,495 512,518 483,529 468,527 445,541 430,546 412,567 397,588 381,576 374,554 385,530 379,509 384,490 377,472 383,455'))
P.append(pol('westmark','Westmark',[296,493],'Westhaven','Państwo zachodniego wybrzeża na południe od Avaru, sąsiadujące z Aelvaris i Arvenorem.','177,379 211,376 231,391 252,388 270,402 297,399 318,403 333,420 353,421 377,433 383,455 377,472 384,490 379,509 385,530 374,554 381,576 368,589 347,596 307,588 290,570 277,568 264,551 249,552 232,565 211,554 194,569 177,565 145,578 112,587 112,445'))
P.append(pol('arvenor','Arvenor',[225,618],'Arvengard','Kraina zachodniego wybrzeża rozdzielona Cieśniną Bramy Rhobara. Jej terytorium obejmuje także część zachodniego półwyspu.','112,587 145,578 177,565 194,569 211,554 232,565 249,552 264,551 277,568 290,570 307,588 304,607 300,627 292,654 282,674 269,707 100,703 100,605',extra=['62,700 394,680 409,699 384,712 387,731 358,741 329,747 312,766 294,771 298,801 273,815 256,834 228,842 215,861 191,865 174,889 150,891 132,919 103,941 62,953']))
P.append(pol('kharadu','Republika Kharadu',[441,605],'Kharad','Republika nad Morzem Koronnym, na południe od Aelvaris i na zachód od Valden.','381,576 397,588 412,567 430,546 445,541 468,527 483,529 512,518 517,539 506,561 523,579 513,598 520,631 494,652 449,660 418,650 398,650 369,672 342,684 293,696 282,674 292,654 300,627 304,607 307,588 347,596 368,589'))
P.append(pol('valden','Valden',[583,531],'Auregard','Państwo startowe kampanii. W Dolinie Koronnej leżą Skalisty Przesmyk, Brzezina i Miasto 1; Nyra wyznacza ich wzajemne położenie.','534,482 556,486 580,478 584,464 600,466 616,448 633,454 656,471 677,457 708,471 735,459 748,442 778,448 784,474 763,490 754,524 743,546 753,561 743,580 721,597 696,600 680,605 660,591 641,584 619,594 596,581 575,592 548,578 523,579 506,561 517,539 512,518 520,495',regional=True))
P.append(pol('free-cities','Liga Wolnych Miast',[598,618],'Valessar','Związek miast nad północnym wybrzeżem Morza Koronnego, na południe od Valden.','523,579 548,578 575,592 596,581 619,594 641,584 660,591 680,605 696,600 711,622 702,647 671,666 615,673 571,665 527,658 494,652 520,631 513,598'))
P.append(pol('vordrak','Wielkie Królestwo Vordraku',[832,543],'Durvord','Królestwo położone w centralnym masywie Vordraku, na wschód od Valden.','795,411 829,400 849,415 877,430 902,448 928,466 940,487 958,519 963,530 941,542 930,562 922,592 912,618 900,647 890,675 865,683 853,665 827,657 807,631 782,618 753,606 743,580 753,561 743,546 754,524 763,490 784,474 778,448 804,435'))
P.append(pol('gharun','Gharun',[960,575],'Gharak','Niewielkie państwo górskie pomiędzy Vordrakiem, Kharganem i Sarvenem.','958,519 987,531 1013,548 1038,571 1058,595 1033,611 1005,618 990,632 968,635 946,650 923,642 900,647 912,618 922,592 930,562 941,542 963,530'))
P.append(pol('elarion','Królestwo Elarionu',[794,646],'Elaris','Państwo nad wschodnim brzegiem Morza Koronnego, na południe od Valden i Vordraku.','721,597 743,580 753,606 782,618 807,631 827,657 853,665 865,683 853,699 830,710 800,704 766,718 739,711 707,686 690,653 711,622 696,600'))
P.append(pol('gornaria','Gornaria',[769,752],'Gornburg','Kraina nad południowo-wschodnim wybrzeżem Morza Koronnego, na zachód od Sarvenu.','739,711 766,718 800,704 830,710 853,699 867,713 865,738 855,754 854,778 867,793 839,801 813,811 781,803 762,797 744,807 718,790 700,792 675,785 646,787 637,763 672,730 704,714'))
P.append(pol('sarven','Wolne Księstwo Sarvenu',[923,752],'Sarvenhold','Księstwo położone nad rzeką Sarven, między Gornarią, Gharunem i Barundem.','900,647 923,642 946,650 968,635 990,632 1000,654 1005,674 991,694 995,720 987,743 989,768 979,795 953,803 924,797 910,809 888,794 867,793 854,778 855,754 865,738 867,713 853,699 865,683 890,675'))
P.append(pol('sarvakar','Sarvakar',[1154,668],None,'Obszar czerwonego masywu górskiego Sarvakar, oznaczony osobną nazwą na mapie państw.','1033,611 1058,595 1089,615 1123,627 1159,623 1190,638 1208,632 1225,648 1246,635 1272,644 1300,644 1306,673 1332,683 1360,692 1378,709 1350,708 1325,716 1293,696 1275,700 1245,700 1223,719 1189,715 1163,715 1143,698 1124,706 1095,695 1081,704 1054,696 1027,711 1005,692 1005,674 1000,654 990,632',kind='Obszar mapy'))
P.append(pol('barund','Królestwo Barundu',[1080,760],'Barundrak','Państwo południowo-wschodnie, obejmujące ziemie na południe od Sarvakaru.','991,694 1005,692 1027,711 1054,696 1081,704 1095,695 1124,706 1143,698 1163,715 1189,715 1209,731 1200,752 1188,768 1189,798 1198,816 1208,847 1219,866 1214,884 1191,906 1166,919 1070,920 1006,833 979,795 989,768 987,743 995,720'))
P.append(pol('azravan','Chanat Azravanu',[1304,765],'Dargosh','Chanat w południowo-wschodniej części Minarolu, między morzem a ziemiami Sarvakaru i Barundu.','1189,715 1223,719 1245,700 1275,700 1293,696 1325,716 1350,708 1378,709 1495,722 1495,852 1309,960 1214,884 1219,866 1208,847 1198,816 1189,798 1188,768 1200,752 1209,731'))
P.append(pol('vaelaris','Królestwo Vaelaris',[1350,574],'Ithariel','Królestwo na wschodnim brzegu Minarolu, nad Oceanem Vaelaris.','1470,461 1505,467 1505,683 1352,684 1332,683 1306,673 1300,644 1285,608 1300,593 1307,568 1332,550 1369,528 1389,507 1424,499 1430,466'))
P.append(pol('silvary','Królestwo Silvary',[660,851],'Silvariel','Leśne królestwo w południowo-zachodniej części kontynentu, w obrębie wielkiego lasu Silvara.','294,771 312,766 329,747 358,741 387,731 409,699 437,729 465,753 500,771 535,758 590,780 637,763 646,787 675,785 700,792 718,790 744,807 762,797 781,803 813,811 839,801 867,793 888,794 910,809 924,797 953,803 979,795 1006,833 990,863 965,863 942,858 912,870 885,861 864,868 850,888 827,900 805,913 781,917 761,915 738,924 714,917 687,927 661,927 626,934 602,915 573,929 541,927 516,914 498,914 479,897 454,890 427,890 407,906 382,896 348,915 322,918 300,927 267,927 240,940 211,948 174,956 132,919 150,891 174,889 191,865 215,861 228,842 256,834 273,815 298,801'))
P.append(pol('solmera','Solmera',[862,934],'Solhaven','Państwo południowego półwyspu, nad Morzem Solaryn, na południowy wschód od Silvary.','761,915 781,917 805,913 827,900 850,888 864,868 885,861 912,870 942,858 965,863 990,863 1030,900 1030,1100 748,1100 739,953'))
P.append(pol('nerassy','Republika Nerassy',[526,1010],'Nerassor','Republika wyspiarska na południe od Silvary; na mapie obejmuje także fragmenty południowego wybrzeża.','376,974 399,965 413,955 438,947 459,953 448,972 431,983 410,985 394,994 376,990',extra=['638,1042 653,1026 673,1020 682,1005 701,1001 717,990 730,1006 721,1019 723,1036 702,1047 681,1057 654,1059','509,1069 528,1055 552,1050 573,1065 563,1077 537,1081 516,1077','429,1025 441,1017 457,1019 470,1031 458,1037 440,1032','471,1057 488,1053 506,1060 498,1068 479,1067','592,1077 607,1067 621,1069 610,1080','359,972 368,966 378,971 367,981','301,919 322,918 334,915 348,915 342,939 325,947 306,948 296,937','479,897 498,914 516,914 541,927 573,929 602,915 626,934 661,927 687,927 714,917 738,924 761,915 772,935 744,951 718,941 700,960 669,974 640,967 613,955 591,949 565,944 537,947 520,943 500,928'],label=[481,974,618,1043]))
P.append(pol('skeldar','Skeldar',[111,470],'Skeldhaven','Wyspiarskie państwo na zachód od głównego lądu, na Oceanie Asterion.','112,310 142,307 152,292 172,287 184,276 211,278 212,298 191,310 195,324 173,334 156,347 133,351 115,366 94,363 107,348 125,336 106,338',extra=['80,382 88,376 93,388 86,400 76,396','49,449 59,441 65,451 58,465 47,468','45,480 54,472 59,487 50,495 40,490','55,508 66,507 74,522 61,532 51,525','103,530 123,525 137,534 146,538 131,547 111,548 102,542','127,397 140,385 151,393 146,411 136,423 121,420','39,405 48,396 58,402 51,416 40,419','205,454 222,446 235,452 221,466 201,473'],label=[50,443,174,504]))
# Quarter-resolution partition, vectorized as closed polygons; the seed polygons
# control borders. A shared mask eliminates overlapping interiors and blank gaps.
# Coastal water is refined only in a narrow strip: never classify an interior
# blue-colored state (Norrgard, Aelvaris, Gornaria) as sea.
S=2
def mask(rings):
    im=Image.new('1',(W//S,H//S))
    d=ImageDraw.Draw(im)
    for ring in rings:d.polygon([(x/S,y/S) for x,y in ring],fill=1)
    return np.asarray(im,dtype=bool)
def simplify(points,tol=2.2):
    if len(points)<4:return points
    # closed ring segmented at an approximately opposite point
    def rdp(a):
        if len(a)<3:return a
        delta=a[-1]-a[0];norm=np.linalg.norm(delta)
        dist=np.abs(delta[0]*(a[1:-1,1]-a[0,1])-delta[1]*(a[1:-1,0]-a[0,0]))/norm if norm else np.linalg.norm(a[1:-1]-a[0],axis=1)
        i=int(np.argmax(dist))+1
        if dist[i-1]<=tol:return np.array([a[0],a[-1]])
        return np.concatenate([rdp(a[:i+1])[:-1],rdp(a[i:])])
    k=len(points)//2
    return np.concatenate([rdp(points[:k+1])[:-1],rdp(points[k:])])
def contours(m):
    # pad so each contour is closed; contourpy emits separate islands + holes.
    gen=contourpy.contour_generator(x=np.arange(-1,W//S+1)*S+S/2,y=np.arange(-1,H//S+1)*S+S/2,z=np.pad(m,1))
    out=[]
    for line in gen.lines(.5):
        if len(line)<8:continue
        line=simplify(line)
        if len(line)<4:continue
        ring=np.clip(np.rint(line[:-1]).astype(int),[0,0],[W,H]).tolist()
        if len(ring)>=3:out.append(ring)
    return out
def layer(rows,name):
    coast=main
    if name=="political":
        # Political illustration draws the Crown Sea from a slightly different
        # projection. Its north shore lies farther south than the physical plate.
        a=main.index([387,685]) if [387,685] in main else main.index([377,703])
        b=main.index([293,688])
        coast=main[:a]+pts('377,703 400,696 429,697 455,699 475,711 489,725 477,735 450,732 434,741 454,752 474,754 490,768 514,770 534,768 548,781 574,776 594,789 622,780 638,785 656,773 666,760 688,751 698,727 708,715 739,713 758,704 785,705 805,708 824,705 850,704 869,694 854,687 829,694 806,692 782,682 763,686 744,671 725,669 730,653 711,647 711,631 699,622 685,627 683,642 669,652 649,663 632,657 613,663 596,655 575,661 553,656 535,651 516,647 504,652 487,651 468,640 449,648 425,644 407,653 394,652 372,668 347,671 335,682 311,675')+main[b:]
    base=mask([coast])
    # Additional manually traced islands, small satellite landforms.
    island_rows=[i for i,r in enumerate(rows) if r.get('labelHit')]
    land=base.copy()
    for i in island_rows:land |= mask(rows[i]['sourceRings'])
    art=np.asarray(Image.open(ROOT/f'assets/maps/atlas/minarol-{name}.webp').convert('RGB').resize((W//S,H//S)),dtype=np.int16)
    R,G,B=art[:,:,0],art[:,:,1],art[:,:,2]
    # The visible blue water can refine the edge of hand-traced coast, but only
    # close to that edge and connected to exterior water. Atlas shading remains transparent.
    blue=(B>R+12)&(G>R+5)&(B>G-4)
    ext=~land
    blue=ndi.binary_closing(blue,iterations=2)
    water=ndi.binary_propagation(ext,mask=ext|blue)
    fringe=land & (ndi.distance_transform_edt(land)<8)
    land &= ~(water & fringe)
    # Keep narrow coastlines and detached island shapes robust; don't give
    # offshore pixels to a mainland nation.
    ids=np.zeros(land.shape,dtype=np.int16)
    for index,row in enumerate(rows,1):
        m=mask(row['sourceRings']) & land
        ids[m]=index
    valid=ids>0
    nearest=ndi.distance_transform_edt(~valid,return_distances=False,return_indices=True)
    ids[land & ~valid]=ids[tuple(nearest[:,land & ~valid])]
    result=[]
    for i,row in enumerate(rows,1):
        m=ids==i
        labels,n=ndi.label(m)
        sizes=np.bincount(labels.flatten());sizes[0]=0
        # Drop very tiny specks caused by the coast and keep meaningful islands.
        m &= sizes[labels]>=5
        rings=contours(m)
        if not rings:raise ValueError(row['id'])
        r={k:v for k,v in row.items() if k!='sourceRings'}
        r['rings']=rings
        x,y=row['anchor']
        if not m[min(H//S-1,y//S),min(W//S-1,x//S)] and not row.get('labelHit'):
            # Preserve a valid interior anchor near the named feature, not a dot.
            coords=np.argwhere(m);dist=(coords[:,1]*S-x)**2+(coords[:,0]*S-y)**2
            q=coords[np.argmin(dist)];r['anchor']=[int(q[1]*S+1),int(q[0]*S+1)]
        result.append(r)
    return result
data={'schemaVersion':1,'width':W,'height':H,'revision':1,'layers':{'geographic':layer(G,'geographic'),'political':layer(P,'political')}}
dst=ROOT/'maps/atlas-world-regions-v1.json'
dst.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'{dst.name}: {len(G)} geographic, {len(P)} political areas, {dst.stat().st_size} bytes')
