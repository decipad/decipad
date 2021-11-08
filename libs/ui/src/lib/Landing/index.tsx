import {
  Box,
  Button,
  Center,
  Heading,
  HStack,
  Icon,
  Image,
  Input,
} from '@chakra-ui/react';
import { signIn } from 'next-auth/client';
import { useState } from 'react';
import { FiLogIn, FiPlay } from 'react-icons/fi';
import { Link, useHistory } from 'react-router-dom';
import { GithubSignInButton } from './GithubSignInButton/GithubSignInButton.component';
import { BodyText, Layout, Wrapper } from './index.styles';

export const Landing = () => {
  const history = useHistory();
  const [inputValue, setInputValue] = useState('');

  return (
    <Wrapper>
      <Layout>
        <Box>
          <Image
            src="/assets/decipad-logo-mark-one-color-rgb.svg"
            alt="Logo"
            width="60px"
            height="60px"
            borderRadius="5px"
          />
        </Box>
        <Center justifyContent="flex-start">
          <Box>
            <Heading size="2xl" mb={3}>
              Make sense of numbers
            </Heading>
            <BodyText maxW="70ch">
              A new way to create, collaborate and build anything you want with
              numbers. No code. No spreadsheets. No fuss.
            </BodyText>
            <HStack
              as="form"
              mt={3}
              onSubmit={(e) => {
                e.preventDefault();
                history.push({}); // signIn `replace`s
                signIn('email', { email: inputValue });
              }}
            >
              <Input
                type="text"
                placeholder="Email Address..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                size="lg"
              />
              <Button
                type="submit"
                px={12}
                leftIcon={<Icon as={FiLogIn} />}
                colorScheme="messenger"
                size="lg"
              >
                Sign in with email
              </Button>
            </HStack>
            <GithubSignInButton
              onClick={() => {
                history.push({}); // signIn `replace`s
                signIn('github');
              }}
            />
            <Link to="/playground">
              <Button
                size="lg"
                colorScheme="messenger"
                mt={3}
                cursor="pointer"
                ml={2}
                leftIcon={<Icon as={FiPlay} />}
              >
                Playground
              </Button>
            </Link>
          </Box>
        </Center>
        <BodyText>&copy; Copyright 2021 N1N Inc. All Rights Reserved</BodyText>
      </Layout>
    </Wrapper>
  );
};
