import EmailConfirmation from 'components/organisms/EmailConfirmation/EmailConfirmation';
import Layout from 'components/organisms/Layout';
import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useConfirmEmailUpdateMutation } from 'redux/api/authAPI';

interface EmailConfirmationProps {
  token: string;
  email: string;
}

const EmailConfirmationPage = ({ token, email }: EmailConfirmationProps) => {
  const [confirmEmailUpdate, { isLoading, isError, error, isSuccess }] = useConfirmEmailUpdateMutation();
  const router = useRouter();

  useEffect(() => {
    if (token && email) {
      confirmEmailUpdate({ token, email });
    }
  }, [token, email, confirmEmailUpdate]);

  return (
    <Layout>
      <EmailConfirmation 
        isLoading={isLoading} 
        isError={isError} 
        error={error} 
        isSuccess={isSuccess}
      />
    </Layout>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { token, email } = context.query;

  if (!token || !email || typeof token !== 'string' || typeof email !== 'string') {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      },
    };
  }

  return {
    props: {
      token,
      email,
    },
  };
};

export default EmailConfirmationPage; 