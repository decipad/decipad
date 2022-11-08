import React from 'react';
import '../css/custom.css';

export default function Terms() {
  return (
    <>
      <div
        style={{
          background: '#f4f6fa',
          display: 'grid',
          gridAutoColumns: '1fr',
          MsGridColumns: '1fr 1fr',
          gridTemplateColumns: '1fr 1fr',
        }}
      >
        <div class="header-gallery">
          <a href="https://www.decipad.com">
            <img
              src="https://uploads-ssl.webflow.com/61dda5267f2552f1a1c52b1f/622257a785a56d257a078fa0_Logomark.svg"
              loading="eager"
              alt=""
              className="logo-svg"
              style={{ backgroundColor: 'transparent' }}
            />
          </a>
        </div>
        <div
          style={{
            display: 'flex',
            marginRight: '40px',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <div class="login-gallery">
            <div
              style={{
                marginRight: '0px',
                marginLeft: '8px',
                padding: '7px 12px 8px',
                borderRadius: '10px',
                backgroundColor: 'rgba(29, 32, 36, 0.08)',
                color: '#121213',
                fontFamily: 'Inter, sans-serif',
                fontWeight: '500',
                fontSize: '15px',
                height: '30.5px',
                lineHeight: '15px',
              }}
            >
              <a
                href="https://alpha.decipad.com/"
                style={{
                  color: '#121213',
                  fontSize: '14px',
                  textDecoration: 'none',
                }}
              >
                Login
              </a>
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          backgroundImage:
            'radial-gradient(circle farthest-corner at 50% -30%, #fafcff, #f2f5f9 30%, #fff 90%)',
        }}
      >
        <div
          style={{
            maxWidth: '800px',
            margin: 'auto',
            marginTop: '100px',
            marginBottom: '120px',
          }}
        >
          <div
            class="fadeIn"
            style={{
              margin: '20px',
            }}
          >
            <div
              style={{
                marginBottom: '50px',
              }}
            >
              <center>
                <h1
                  class="title-gallery"
                  style={{
                    fontFamily: 'Alliance, sans-serif',
                    fontSize: '70px',
                    lineHeight: '120%',
                    fontWeight: '500',
                  }}
                >
                  Terms of Service
                </h1>
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '20px',
                    color: '#5f6486',
                  }}
                >
                  Laste Updated on November 8th 2022
                </p>
                <p>
                  See also <u><a href="https://app.decipad.com/docs/privacy">Privacy Policy</a></u> <u>Cookie Policy</u>{' '}
                  <u>Copyright Notice</u>
                </p>
              </center>
            </div>
            <p>
              These terms and conditions (‘Terms’) apply to the Decipad service
              (“Service”). Please read them carefully, as they contain important
              information about the Service, the rules for using it, and the
              limitation of our legal liability. You can print off these Terms
              or store them for future reference. If you do not agree to these
              Terms, you must not use the Service.
            </p>
            <br></br>

            <h2>1. About Us</h2>

            <p>
              These terms and conditions (‘Terms’) apply to the Decipad service
              (“Service”). Please read them carefully, as they contain important
              information about the Service, the rules for using it, and the
              limitation of our legal liability. You can print off these Terms
              or store them for future reference. If you do not agree to these
              Terms, you must not use the Service.
            </p>

            <h2>2. About Us</h2>

            <p>
              These terms and conditions (‘Terms’) apply to the Decipad service
              (“Service”). Please read them carefully, as they contain important
              information about the Service, the rules for using it, and the
              limitation of our legal liability. You can print off these Terms
              or store them for future reference. If you do not agree to these
              Terms, you must not use the Service.
            </p>

            <br></br>

            <hr></hr>
            <br></br>
            <center>
              <br></br>
              <p>
                Have any questions? Send us an email at{' '}
                <u>
                  <a href="mailto:support@decipad.com">support@decipad.com</a>
                </u>{' '}
                or write us at:
              </p>
            </center>
          </div>
        </div>
      </div>
    </>
  );
}
