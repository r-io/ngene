import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Text from 'components/atoms/Text';
import Link from 'next/link';
import { useEffect } from 'react';
import { useGetUserMutation } from 'redux/api/authAPI';
import { useAppDispatch } from 'redux/hooks';
import { loadUser } from 'redux/slices/userSlice';

interface EmailConfirmationProps {
  isLoading: boolean;
  isError: boolean;
  error: any;
  isSuccess: boolean;
}

const EmailConfirmation: React.FC<EmailConfirmationProps> = ({
  isLoading,
  isError,
  error,
  isSuccess,
}) => {
  const dispatch = useAppDispatch();
  const [getUser, { data: userData, isSuccess: userIsSuccess }] = useGetUserMutation();

  useEffect(() => {
    if (isSuccess) {
      getUser();
    }
  }, [isSuccess, getUser]);

  useEffect(() => {
    if (userIsSuccess && userData) {
      dispatch(loadUser(userData));
    }
  }, [userIsSuccess, userData, dispatch]);

  const getErrorMessage = () => {
    if (!error) return 'An error occurred';
    if ('status' in error) {
      // FetchBaseQueryError
      if (typeof error.data === 'object' && error.data && 'message' in error.data) {
        const errorData = error.data as { message: string };
        return errorData.message;
      }
      return 'An error occurred during email confirmation';
    }
    // SerializedError
    return error.message || 'An error occurred during email confirmation';
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-lg shadow-md">
        <Text className="text-center text-2xl font-bold mb-6">
          Confirming Email Address
        </Text>
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-700"></div>
        </div>
        <Text className="text-center mt-4">
          Please wait while we confirm your email address...
        </Text>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-lg shadow-md">
        <div className="flex justify-center mb-4">
          <ExclamationCircleIcon className="h-16 w-16 text-red-500" />
        </div>
        <Text className="text-center text-2xl font-bold mb-4">
          Email Confirmation Failed
        </Text>
        <Text className="text-center mb-6 text-red-500">
          {getErrorMessage()}
        </Text>
        <div className="flex justify-center">
          <Link href="/my-account?tab=account-details" passHref>
            <Button>Return to Account</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-lg shadow-md">
        <div className="flex justify-center mb-4">
          <CheckCircleIcon className="h-16 w-16 text-green-500" />
        </div>
        <Text className="text-center text-2xl font-bold mb-4">
          Email Address Confirmed
        </Text>
        <Text className="text-center mb-6">
          Your email address has been successfully updated. You can now use your new email address to sign in.
        </Text>
        <div className="flex justify-center">
          <Link href="/my-account?tab=account-details" passHref>
            <Button>Return to Account</Button>
          </Link>
        </div>
      </div>
    );
  }

  return null;
};

export default EmailConfirmation; 