<?php
$isEssayConfirmation = isset($_GET['tipo']) && $_GET['tipo'] === 'ensayo';
$returnUrl = $isEssayConfirmation
	? 'https://acusticaspectrum.com/ensayos.html'
	: 'https://acusticaspectrum.com/contact.html';
$returnLabel = $isEssayConfirmation ? 'ensayos' : 'contacto';
?>
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>Acústica Spectrum</title>
  <meta http-equiv="refresh" content="7;url=<?php echo htmlspecialchars($returnUrl, ENT_QUOTES, 'UTF-8'); ?>">

<!-- Stylesheets -->
<link href="/css/bootstrap.css" rel="stylesheet">
<link href="/css/style.css" rel="stylesheet">
<link href="/css/responsive.css" rel="stylesheet">

<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&family=Nunito+Sans:wght@300;600;700;800;900&display=swap" rel="stylesheet">

<!-- Color Switcher Mockup -->
<!-- Color Themes -->
<link href="/css/color-themes/default-theme.css" rel="stylesheet">

<link rel="shortcut icon" href="/images/fav.png" type="image/x-icon">
<link rel="icon" href="/images/fav.png" type="image/x-icon">

<!-- Responsive -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0">
</head>

<body class="hidden-bar-wrapper">

	<!--Whatsapp-->
	<meta charset="UTF-8">

  </head>
  
  <body>
  
	<link rel="stylesheet" href="https://maxcdn.bootstrapcdn.com/font-awesome/4.5.0/css/font-awesome.min.css">
  <a href="https://api.whatsapp.com/send?phone=+525555670878&text=Quisiera%20m%C3%A1s%20informaci%C3%B3n%20sobre%20sus%20servicios%20" class="float" target="_blank" rel="noopener noreferrer">
  <i class="fa fa-whatsapp my-float"></i>
  </a>

<div class="page-wrapper">
 	
    <!-- Preloader -->
    <div class="preloader"></div>
 	
 	<!-- Main Header-->
    <header class="main-header header-style-one">
    	
		<!-- Header Top -->
        <div class="header-top">
            <div class="auto-container">
                <div class="clearfix">
					<!-- Top Left -->
					<div class="top-left">
						<!-- Info List -->
						<ul class="info-list">
							<li><a href="/cdn-cgi/l/email-protection#11317072646265787270626174726563647c5161637e757876683f7f74653f7c69"><span class="icon flaticon-email"></span>  <span class="__cf_email__" data-cfemail="6405071117100d070517140107101611092414160b000d031d4a0a01104a091c">[email&#160;protected]</span></a></li>
							<li><a href="teléfonp:55 55 67 0878"><span class="icon flaticon-telephone"></span> 55 55 67 0878</a></li>
						</ul>
					</div>
					
					<!-- Top Right -->
                    <div class="top-right pull-right">
						<!-- Social Box -->
						<ul class="social-box">
							<li><a href="https://www.facebook.com/IAS0322" class="fa fa-facebook-f" target="_blank" rel="noopener noreferrer"></a></li>
							<li><a href="https://www.linkedin.com/company/ingenieria-acustica-spectrum/" class="fa fa-linkedin" target="_blank" rel="noopener noreferrer"></a></li>
							<li><a href="https://www.instagram.com/ingenieriaacusticaspectrum/?hl=es-la" class="fa fa-instagram" target="_blank" rel="noopener noreferrer"></a></li>
						</ul>
                    </div>
					
                </div>
            </div>
        </div>
		
		<!--Header-Upper-->
        <div class="header-upper">
        	<div class="auto-container clearfix">
            	
				<div class="pull-left logo-box">
					<div class="logo"><a href="/index.html"><img src="/images/IAS_logo.png" alt="" title=""></a></div>
				</div>
				
				<div class="nav-outer clearfix">
					<!--Mobile Navigation Toggler-->
					<div class="mobile-nav-toggler"><span class="icon flaticon-menu"></span></div>
					<!-- Main Menu -->
					<nav class="main-menu navbar-expand-md">
						<div class="navbar-header">
							<!-- Toggle Button -->    	
							<button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
								<span class="icon-bar"></span>
								<span class="icon-bar"></span>
								<span class="icon-bar"></span>
							</button>
						</div>
						
						<div class="navbar-collapse collapse clearfix" id="navbarSupportedContent">
							<ul class="navigation clearfix">
								<li class="index.html"><a href="/index.html">Inicio</a>
									<ul>
										
										
									</ul>
								</li>
								<li class="dropdown"><a href="#">Servicios</a>
									<ul>
										<li><a href="/laboratorio.html">Laboratorio de Ensayo</a></li>
										<li><a href="/ensayos.html">Ensayos de Aptitud</a></li>
										<li><a href="/control.html">Control de Ruido</a></li>
										<li><a href="/pruebas.html">Pruebas Especiales</a></li>
										<li><a href="/modelacion.html">Modelación Acústicas</a></li>
										<li><a href="/arquitectonica.html">Acústica Arquitectónica</a></li>
										<li><a href="/capacitacion.html">Capacitación</a></li>
										
									</ul>
								</li>
								<li class="dropdown"><a href="#">Productos</a>
									<ul>
										<li><a href="/sound.html">SoundPLAN</a></li>
										<li><a href="/cirrus.html">Cirrus Research plc</a></li>
										<li><a href="/cortinas.html">Cortinas Acústicas</a></li>
										<li><a href="/cabinas.html">Cabinas Acústicas</a></li>
									
									</ul>
								</li>
								
								
								<li><a href="/contact.html">Contácto</a></li>
							</ul>
						</div>
					</nav>
					
					<!-- Main Menu End-->
					<div class="outer-box clearfix">
					
						
						
						
						
						<!-- Nav Btn -->
						<div class="nav-btn navSidebar-button"><span class="icon flaticon-menu-2"></span></div>
						
						<!-- Quote Btn -->
						<div class="btn-box">
							<a href="/contact.html" class="theme-btn btn-style-one"><span class="txt">Consúltanos</span></a>
						</div>
							
					</div>
				</div>
				
            </div>
        </div>
        <!--End Header Upper-->
        
		<!-- Sticky Header  -->
        <div class="sticky-header">
            <div class="auto-container clearfix">
                <!--Logo-->
                <div class="logo pull-left">
                    <a href="/index.html" title=""><img src="/images/logo-small_acus.png" alt="" title=""></a>
                </div>
                <!--Right Col-->
                <div class="pull-right">
                    <!-- Main Menu -->
                    <nav class="main-menu">
                        <!--Keep This Empty / Menu will come through Javascript-->
                    </nav><!-- Main Menu End-->
					
					<!-- Main Menu End-->
					<div class="outer-box clearfix">
						
						<!-- Nav Btn -->
						<div class="nav-btn navSidebar-button"><span class="icon flaticon-menu"></span></div>
						
					</div>
					
                </div>
            </div>
        </div><!-- End Sticky Menu -->
    
		<!-- Mobile Menu  -->
        <div class="mobile-menu">
            <div class="menu-backdrop"></div>
            <div class="close-btn"><span class="icon flaticon-multiply"></span></div>
            
            <nav class="menu-box">
                <div class="nav-logo"><a href="/index.html"><img src="/images/acus_logo.png" alt="" title=""></a></div>
                <div class="menu-outer"><!--Here Menu Will Come Automatically Via Javascript / Same Menu as in Header--></div>
            </nav>
        </div><!-- End Mobile Menu -->
	
    </header>
    <!-- End Main Header -->
	
	<!-- Sidebar Cart Item -->
	<div class="xs-sidebar-group info-group">
		<div class="xs-overlay xs-bg-black"></div>
		<div class="xs-sidebar-widget">
			<div class="sidebar-widget-container">
				<div class="widget-heading">
					<a href="#" class="close-side-widget">
						X
					</a>
				</div>
				<div class="sidebar-textwidget">
					
					<!-- Sidebar Info Content -->
					<div class="sidebar-info-contents">
						<div class="content-inner">
							<div class="logo">
								<a href="/index.html"><img src="/images/logo-ias-white.png" alt="" /></a>
							</div>
							<div class="content-box">
								<h2>Nosotros</h2>
								<p class="text">Somos una empresa mexicana con más de 36 años de experiencia. Consulte nuestros Productos, Servicios y Ensayos de Aptitud.</p>
								<a href="/ensayos.html" class="theme-btn btn-style-two"><span class="txt">Ensayos de Aptitud</span></a>
							</div>
							<div class="contact-info">
								<h2>Contáctanos</h2>
								<ul class="list-style-one">
									<li><span class="icon fa fa-location-arrow"></span>Apaseo El Alto 66</li>
									<li><span class="icon fa fa-phone"></span>55 55 67 0878</li>
									<li><span class="icon fa fa-envelope"></span><a href="/cdn-cgi/l/email-protection" class="__cf_email__" data-cfemail="5f3e3c2a2c2b363c3e2c2f3a3c2b2d2a321f2f2d303b36382671313a2b713227">[email&#160;protected]</a></li>
									
								</ul>
							</div>
							<!-- Social Box -->
							<ul class="social-box">
								<li><a href="https://www.facebook.com/IAS0322" class="fa fa-facebook-f"></a></li>
								<li><a href="https://www.linkedin.com/company/ingenieria-acustica-spectrum/" class="fa fa-linkedin"></a></li>
								<li><a href="https://www.instagram.com/ingenieriaacusticaspectrum/?hl=es-la" class="fa fa-instagram" target="_blank" rel="noopener noreferrer"></a></li>

							</ul>
						</div>
					</div>
					
				</div>
			</div>
		</div>
	</div>
	<!-- END sidebar widget item -->
	
<!--Page Title-->
<section class="page-title">
	<div class="pattern-layer-one" style="background-image: url(/images/background/pattern-16.png)"></div>
	<div class="auto-container">
		<h2>Mensaje Enviado Correctamente</h2>
		<ul class="page-breadcrumb">
			<li>Tu mensaje se envió correctamente. Recibirás un correo de confirmación y serás redirigido a la página de <?php echo $returnLabel; ?>.</li>
		</ul>
	</div>
</section>
<!--End Page Title-->


<!--Scroll to top-->
<div class="scroll-to-top scroll-to-target" data-target="html"><span class="fa fa-arrow-up"></span></div>

<script data-cfasync="false" src="/cdn-cgi/scripts/5c5dd728/cloudflare-static/email-decode.min.js"></script><script src="/js/jquery.js"></script>
<script src="/js/popper.min.js"></script>
<script src="/js/bootstrap.min.js"></script>
<script src="/js/jquery.mCustomScrollbar.concat.min.js"></script>
<script src="/js/nav-tool.js"></script>
<script src="/js/script.js"></script>
</body>
</html>
