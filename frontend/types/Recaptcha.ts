export interface IRecaptchaVerifyResponse {
	success: boolean;
	challenge_ts: string;
}

export interface IRecaptchaVerifyPayload {
	captcha: string;
}
