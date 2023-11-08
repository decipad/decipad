import { expect, test as smoketest } from '../manager/decipad-tests';

smoketest(
  'check live collaboration same notebook @smoke',
  async ({ randomFreeUser }) => {
    const { page: userAPage, notebook: userANotebook } = randomFreeUser;
    const userB = await randomFreeUser.new();
    const { page: userBPage } = userB;
    const currentDate = new Date().getTime();
    const notebookTitle = currentDate.toString();
    let notebookURL = '';

    await smoketest.step(
      'create notebook and invite [userA] to collaborate',
      async () => {
        await randomFreeUser.createAndNavNewNotebook();
        await userANotebook.updateNotebookTitle(notebookTitle);
        notebookURL = userAPage.url();
        await userANotebook.inviteNotebookCollaborator(userB.email);
      }
    );

    await smoketest.step(
      '[userA] create new workspace to duplicate shared notebook',
      async () => {
        await userBPage.goto(notebookURL);
        await expect(userBPage.getByText(`${notebookTitle}`)).toBeVisible();
      }
    );
  }
);
