import { User } from '@decipad/interfaces';
import { EmailGenerator } from './types';
import salutation from './utils/salutation';

const genericInvite: EmailGenerator<{
  from: User;
  to: User;
  resource: { type: string };
  resourceName: string;
  inviteAcceptLink: string;
}> = ({ from, to, resource, resourceName, inviteAcceptLink }) => ({
  subject: `${from.name} invites you to a ${resource.type}`,
  body: `
  <!doctype html>
  <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
      <title>Decipad Login Email</title>
      <style>
  @media only screen and (max-width: 620px) {
    table.body h1 {
      font-size: 14px !important;
      margin-bottom: 10px !important;
    }

    table.body p,
  table.body ul,
  table.body ol,
  table.body td,
  table.body span,
  table.body a {
      font-size: 14px !important;
    }

    table.body .wrapper,
  table.body .article {
      padding: 10px !important;
    }

    table.body .content {
      padding: 0 !important;
    }

    table.body .container {
      padding: 0 !important;
      width: 100% !important;
    }

    table.body .main {
      border-left-width: 0 !important;
      border-radius: 0 !important;
      border-right-width: 0 !important;
    }

    table.body .btn table {
      width: 100% !important;
    }

    table.body .btn a {
      width: 100% !important;
    }

    table.body .img-responsive {
      height: auto !important;
      max-width: 100% !important;
      width: auto !important;
    }
  }
  @media all {
    .ExternalClass {
      width: 100%;
    }

    .ExternalClass,
  .ExternalClass p,
  .ExternalClass span,
  .ExternalClass font,
  .ExternalClass td,
  .ExternalClass div {
      line-height: 100%;
    }

    .apple-link a {
      color: inherit !important;
      font-family: inherit !important;
      font-size: inherit !important;
      font-weight: inherit !important;
      line-height: inherit !important;
      text-decoration: none !important;
    }

    #MessageViewBody a {
      color: inherit;
      text-decoration: none;
      font-size: inherit;
      font-family: inherit;
      font-weight: inherit;
      line-height: inherit;
    }

    .btn-primary table td:hover {
      background-color: #dafca6 !important;
    }

    .btn-primary a:hover {
      background-color: #dafca6 !important;
      border-color: #dafca6 !important;
    }
  }
  </style>
    </head>
    <body style="background-color: #f6f6f6; font-family: Inter, sans-serif; -webkit-font-smoothing: antialiased; font-size: 14px; line-height: 1.4; margin: 0; padding: 0; -ms-text-size-adjust: 100%; -webkit-text-size-adjust: 100%; color: #4d5664; word-break:break-all;">
      <span class="preheader" style="color: transparent; display: none; height: 0; max-height: 0; max-width: 0; opacity: 0; overflow: hidden; mso-hide: all; visibility: hidden; width: 0;">This is preheader text. Some clients will show this text as a preview.</span>
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="body" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; background-color: #f6f6f6; width: 100%;" width="100%" bgcolor="#f6f6f6">
        <tr>
          <td style="font-family: Inter, sans-serif; font-size: 14px; vertical-align: top;" valign="top">&nbsp;</td>
          <td class="container" style="font-family: Inter, sans-serif; font-size: 14px; vertical-align: top; display: block; max-width: 580px; padding: 10px; width: 580px; margin: 0 auto;" width="580" valign="top">
            <div class="content" style="box-sizing: border-box; display: block; margin: 0 auto; max-width: 580px; padding: 10px;">

              <!-- START CENTERED WHITE CONTAINER -->
              <table role="presentation" class="main" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; background: #ffffff; border-radius: 3px; width: 100%;" width="100%">

                <!-- START MAIN CONTENT AREA -->
                <tr>
                  <td class="wrapper" style="font-family: sans-serif; font-size: 14px; vertical-align: top; box-sizing: border-box; padding: 20px;" valign="top">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: 100%;" width="100%">
                      <tr>
                        <td style="font-family: Inter, sans-serif; font-size: 14px; vertical-align: top;" valign="top">
                          <p style="font-family: Inter, sans-serif; font-size: 14px; font-weight: normal; margin: 0; margin-bottom: 15px;">Hi there,</p>
                          <p style="font-family: Inter, sans-serif; font-size: 14px; font-weight: normal; margin: 0; margin-bottom: 15px;">${from.name} has shared a ${resource.type} named "${resourceName}".</p>
                          <table role="presentation" border="0" cellpadding="0" cellspacing="0" class="btn btn-primary" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; box-sizing: border-box; width: 100%;" width="100%">
                            <tbody>
                              <tr>
                                <td align="left" style="font-family: Inter, sans-serif; font-size: 14px; vertical-align: top;" valign="top">
                                  <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="border-collapse: separate; mso-table-lspace: 0pt; mso-table-rspace: 0pt; width: auto;">
                                    <tbody>
                                      <tr>
                                        <td style="font-family: Inter, sans-serif; font-size: 14px; vertical-align: top; border-radius: 5px; text-align: center; background-color: #c1fa6b;" valign="top" align="center" bgcolor="#3498db"> <a href="${inviteAcceptLink}" target="_blank" style="border: solid 1px #c1fa6b; border-radius: 5px; box-sizing: border-box; cursor: pointer; display: inline-block; font-size: 12px; font-weight: bold; margin: 0; padding: 7px 15px; text-decoration: none; text-transform: capitalize; background-color: #c1fa6b; border-color: #c1fa6b; color: #161f2c;">Accept</a> </td>
                                      </tr>
                                    </tbody>
                                  </table>
                                </td>
                              </tr>
                            </tbody>
                          </table>

                          <p style="font-family: Inter, sans-serif; font-size: 12px; font-weight: normal; margin: 0; margin-bottom: 15px; color: #b9b9b9"><br><i>In alternative, you may use this link</i></p>
                          <a style="font-family: Inter, sans-serif; font-size: 12px; font-weight: normal; margin: 0; margin-bottom: 15px; color: #b9b9b9;" href="${inviteAcceptLink}">${inviteAcceptLink}</a>

                          <p style="font-family: Inter, sans-serif; font-size: 12px; font-weight: normal; margin: 0; margin-bottom: 15px; color: #b9b9b9"><br><i>If you don't want to accept this invitation you can safely ignore this email.</i></p>
                          <p style="font-family: Inter, sans-serif; font-size: 14px; font-weight: normal; margin: 0; margin-bottom: 15px;">The Decipad team</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

              <!-- END MAIN CONTENT AREA -->
              </table>
              <!-- END CENTERED WHITE CONTAINER -->

            </div>
          </td>
          <td style="font-family: sans-serif; font-size: 14px; vertical-align: top;" valign="top">&nbsp;</td>
        </tr>
      </table>
    </body>
  </html>
`,
});
export default genericInvite;
