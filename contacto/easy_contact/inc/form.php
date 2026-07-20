<a
  href="https://api.whatsapp.com/send?phone=+525555670878&amp;text=Quisiera%20m%C3%A1s%20informaci%C3%B3n%20sobre%20sus%20servicios"
  class="float"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Contactar a Acústica Spectrum por WhatsApp"
>
  <i class="fa fa-whatsapp my-float" aria-hidden="true"></i>
</a>

<?php if ($validFormDisplay): ?>
<div id="contactForm">
  <div class="contact-form">
    <section class="contact-map-section">
      <div class="auto-container">
        <div class="sec-title">
          <div class="clearfix">
            <div class="pull-left">
              <div class="title"></div>
              <h1>Mensaje</h1>
            </div>
          </div>
        </div>

        <div class="body">
          <?php if ($successSent): ?>
            <div id="successMessage"><?php echo easyContactEscape($successMessage); ?></div>
          <?php endif; ?>

          <?php if (!empty($formErrorMessage)): ?>
            <div class="errorText" role="alert"><?php echo easyContactEscape($formErrorMessage); ?></div>
          <?php endif; ?>

          <p class="desc">
            <?php echo easyContactEscape($formDescription); ?>
            <span class="errorAst" aria-hidden="true">*</span>
          </p>

          <form action="<?php echo easyContactEscape($_SERVER['PHP_SELF']); ?>" method="post" <?php echo $formEnctype; ?>>
            <input type="hidden" name="csrf_token" value="<?php echo easyContactEscape($_SESSION['easy_contact_csrf']); ?>">

            <div aria-hidden="true" style="position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden;">
              <label for="company_website">Sitio web</label>
              <input type="text" id="company_website" name="company_website" value="" tabindex="-1" autocomplete="off">
            </div>

            <?php foreach ($easyForm->field as $varName => $arrValue): ?>
              <?php $easyForm->displayField($varName, $successSent); ?>
            <?php endforeach; ?>

            <div class="form-group">
              <button class="theme-btn btn-style-three" name="submit" type="submit" id="submit">
                <span class="txt">Enviar mensaje</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  </div>
</div>
<?php else: ?>
  <div class="errorText" role="alert">El formulario no está disponible.</div>
<?php endif; ?>
