import { EmailGenerator } from './types';

const authMagiclink: EmailGenerator<{ url: string }> = ({ url }) => ({
  subject: `Log in to Decipad`,
  body: `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <html lang="en">
  
    <head data-id="__react-email-head">
      <style type="text/css">
        @import url(https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&amp;display=swap);
      </style>
      <style>
        @font-face {
          font-family: &#x27;
          Inter&#x27;
          ;
          font-style: normal;
          font-weight: 400;
          mso-font-alt: &#x27;
          Helvetica&#x27;
          ;
          src: url(https://github.com/rsms/inter/raw/master/docs/font-files/Inter-Regular.woff2) format(&#x27; woff2&#x27; );
        }
  
        * {
          font-family: &#x27;
          Inter&#x27;
          ,
          Helvetica;
        }
      </style>
      <style>
        @font-face {
          font-family: &#x27;
          Inter&#x27;
          ;
          font-style: semibold;
          font-weight: 500;
          mso-font-alt: &#x27;
          Helvetica&#x27;
          ;
          src: url(https://github.com/rsms/inter/raw/master/docs/font-files/SemiBold.woff2) format(&#x27; woff2&#x27; );
        }
  
        * {
          font-family: &#x27;
          Inter&#x27;
          ,
          Helvetica;
        }
      </style>
      <style>
        @font-face {
          font-family: &#x27;
          Inter&#x27;
          ;
          font-style: bold;
          font-weight: 600;
          mso-font-alt: &#x27;
          Helvetica&#x27;
          ;
          src: url(https://github.com/rsms/inter/raw/master/docs/font-files/Bold.woff2) format(&#x27; woff2&#x27; );
        }
  
        * {
          font-family: &#x27;
          Inter&#x27;
          ,
          Helvetica;
        }
      </style>
    </head>
    <div id="__react-email-preview" style="display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0">Log in with this magic link
    </div>
  
    <body data-id="__react-email-body" style="background-color:#ffffff;padding-top:64px;padding-bottom:64px;padding-right:24px;padding-left:24px;max-width:480px;margin:auto">
      <table align="center" width="100%" data-id="__react-email-container" role="presentation" cellSpacing="0" cellPadding="0" border="0" style="max-width:37.5em;font-family:&#x27;Inter&#x27;, Helvetica, Arial, sans-serif;margin:0 auto;color:#161F2C">
        <tbody>
          <tr style="width:100%">
            <td><img data-id="react-email-img" alt="Decipad&#x27;s Logo" src="https://user-images.githubusercontent.com/12210180/251700875-656a507b-4b2a-4d03-b947-34f44d71e926.png" width="56" height="56" style="display:block;outline:none;border:none;text-decoration:none" />
              <h1 data-id="react-email-heading" style="font-family:&#x27;Inter&#x27;, Helvetica, Arial, sans-serif;font-size:32px;line-height:44px;margin-bottom:32px;font-weight:500;letter-spacing:-0.64px">Log in to Decipad</h1>
              <p data-id="react-email-text" style="font-size:16px;line-height:24px;margin:16px 0;font-family:&#x27;Inter&#x27;, Helvetica, Arial, sans-serif;margin-bottom:16px;margin-top:0">Here is your link to securely log in and get started with Decipad</p><a href="${url}" data-id="react-email-button" target="_blank" style="background-color:#CDFB89;border-radius:10px;font-size:16px;font-weight:500;text-decoration:none;text-align:center;display:inline-block;color:#161F2C;line-height:100%;padding:10px 16px;max-width:100%"><span><!--[if mso]><i style="letter-spacing: 16px;mso-font-width:-100%;mso-text-raise:15" hidden>&nbsp;</i><![endif]--></span><span style="max-width:100%;display:inline-block;line-height:120%;mso-padding-alt:0px;mso-text-raise:7.5px">Log in to Decipad</span><span><!--[if mso]><i style="letter-spacing: 16px;mso-font-width:-100%" hidden>&nbsp;</i><![endif]--></span></a>
              <table align="center" width="100%" data-id="__react-email-container" role="presentation" cellSpacing="0" cellPadding="0" border="0" style="max-width:37.5em;margin:16px 0">
                <tbody>
                  <tr style="width:100%">
                    <td>
                      <p data-id="react-email-text" style="font-size:16px;line-height:24px;margin:16px 0;margin-bottom:8px">Alternatively, you can use this link:</p><code style="display:inline-block;padding:16px;background-color:#F5F7FA;border-radius:10px;width:90.5%"><a href="${url}" data-id="react-email-link" target="_blank" style="color:#3266F5;text-decoration:none;font-size:14px">${url}/a></code>
                      <p data-id="react-email-text" style="font-size:16px;line-height:24px;margin:16px 0;margin-bottom:8px">If you didn&#x27;t try to log in, you can safely ignore this email.</p>
                    </td>
                  </tr>
                </tbody>
              </table>
              <hr data-id="react-email-hr" style="width:100%;border:none;border-top:1px solid #eaeaea;border-color:#E5E9F0;margin:24px 0" />
              <h1 data-id="react-email-heading" style="font-size:20px;line-height:28px;margin-bottom:8px;font-weight:500;letter-spacing:-0.4px;margin-top:0">Decipad</h1>
              <p data-id="react-email-text" style="font-size:14px;line-height:24px;margin:16px 0;margin-bottom:8px;margin-top:0">Interactive notebook that helps everyone tell stories using data.</p>
            </td>
          </tr>
        </tbody>
      </table>
    </body>
  
  </html>`,
});
export default authMagiclink;
