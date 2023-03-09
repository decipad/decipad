## Motivation

e2e snapshots look different depending on whether they were run on macOS or Linux. We need a way of creating snapshots on dev machines for our CI tests to compare against. Running Decipad's e2e tests in a Linux vm on a mac is a task that is fraught with sadness, but it can be done, and this document is an attempt to explain how.

## Setting up a Multipass instance

Install [multipass](https://multipass.run/install).

Once you've verified it's installed with `multipass -h` run

```
multipass launch --disk=50G --memory=16G --cpus=4
```

This is a liberally provisioned instance, and you might want to dial down memory/disk space/CPU cores on your machine if you're relatively short. But be warned: you can't change them once you've created an instance, and you could lose an entire day to trying to home in on the ideal resource limits like I did.

Once your multipass instance is set up you should be able to see it running with `multipass list`. Find its name (it will probably follow the [adjective]-[animal species]) and jump into it with `multipass [instance-name]`

## Set up github access

Create a new ssh key. You should probably do it with [the latest method github recommends](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent). I created mine with

```
ssh-keygen -t ed25519 -C "your_email@example.com"
```

If you used ed25519 and chose the default location for the key you can view the public key with

```
cat ~/.ssh/ed25519.pub
```

Copy this add it as a new SSH key in your [github settings](https://github.com/settings/keys).

If any of this didn't work, then again check out the [github guide](ttps://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent) on how to do it.

Now you should be able to clone the repo the usual way with

```
git clone git@github.com:decipad/decipad.git
```

Remember when it asks whether you want to trust github, you have to type "yes" you can't just hit enter five times in a row and wonder why it isn't working. This is what I did.

## Install node/npm

Install node and npm

```
sudo apt update
sudo apt install nodejs npm
```

## Set up nvm

Now install nvm, I did this with `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.3/install.sh | bash` but you should probably check out the [official nvm page](https://github.com/nvm-sh/nvm) and adjust for how comfortable you are with piping random shell scripts from the web straight into `bash`.

Check that `nvm` is visible to your shell with

```
nvm -v
```

If it isn't, refresh your shell with

```
exec bash
```

now install the version of node you need, for me that was

```
nvm install 18
```

then make it your default with

```
nvm alias default 18
```

## Install Yarn

Install yarn with

```
npm install yarn -g
```

## Set up AWS

First run

```
sudo apt install zip unzip
```

Now follow [Amazon's instructions](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) for installing the AWS cli. Or, again depending on your tolerance for piping random shell scripts to bash, run

```
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

Once it's configured run

```
aws configure
```

enter your credentials, and set your AWS region to `eu-west-2`

## Set up swap

You might be able to get away with not doing this part depending on how much memory you gave your instance. But it'll probably save you time in the long run if you do it now. I've copied these instructions from [this guide](https://www.howtogeek.com/455981/how-to-create-a-swap-file-on-linux/) which is good imo, so go there for more detail or if anything is wrong with my instructions.

First create a file with the amount of swap you think you need.

| Memory needed | Command                                                  |
| ------------- | -------------------------------------------------------- |
| 1GB           | sudo dd if=/dev/zero of=/swapfile bs=1024 count=1048576  |
| 2GB           | sudo dd if=/dev/zero of=/swapfile bs=1024 count=2097152  |
| 4GB           | sudo dd if=/dev/zero of=/swapfile bs=1024 count=4194304  |
| 8GB           | sudo dd if=/dev/zero of=/swapfile bs=1024 count=8388608  |
| 16GB          | sudo dd if=/dev/zero of=/swapfile bs=1024 count=16777216 |
| 32GB          | sudo dd if=/dev/zero of=/swapfile bs=1024 count=33554432 |

I chose 16gb and it worked, so it's probably best to go with that.

You now should be able to see your swap file:

```
ll /swapfile
```

Set its permissions:

```
sudo chmod 600 /swapfile
```

Get it ready for some swapping action

```
sudo mkswap /swapfile
```

Now we can start using it:

```
sudo swapon /swapfile
```

We should also modify `fstab` to make sure it runs on startup

```
sudo nano /etc/fstab
```

Add the following line to the bottom of the file, save and quit:

```
/swapfile    none    swap    sw,pri=10    0    0

```

Now you can check whether swap is being used with

```
swapon --show
```

## Increase node memory allocation

By default node processes get 4gb, you might run out of heap space trying to build decipad with that much, so bump it up to 16:

```
export NODE_OPTIONS=--max_old_space_size=16384
```

## Build decipad

First:

```
cd ~/decipad
```

Now don't forget to run

```
yarn install
```

Then build the front and backend:

```
yarn build:frontend
yarn build:backend
```

## Install Playwright dependencies

Install Playwright deps with

```
sudo apt-get install libgbm1 libasound2
```

## Run e2e tests (finally!)

You are now ready to run e2e tests with

```
yarn e2e
```

Alternatively you can run individual tests by `cd`ing to `apps/e2e` and running:

```
npx playwright test <<test-name-pattern>>  [--debug]
```
