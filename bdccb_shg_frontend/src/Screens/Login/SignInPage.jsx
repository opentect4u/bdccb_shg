import React, { useState, useEffect, useRef } from "react"
import { useFormik } from "formik"
import * as Yup from "yup"
import { NavLink, useNavigate } from "react-router-dom"
import LOGO from "../../Assets/Images/ssvws_crop-round.png"
import axios from "axios"
import { Select, Spin } from "antd"
import { LoadingOutlined } from "@ant-design/icons"
import { url, url_bdccb } from "../../Address/BaseUrl"
import { Message } from "../../Components/Message"
import { generateRandomAlphanumeric } from "../../Utils/generateRandomAlphanumeric"
import { routePaths } from "../../Assets/Data/Routes"
import { useSocket } from "../../Context/SocketContext"
import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import Visibility from "@mui/icons-material/Visibility"
import VisibilityOff from "@mui/icons-material/VisibilityOff"
import AccountBalance from "@mui/icons-material/AccountBalance"
import coverPhoto from "../../Assets/Images/shg_tailoring_hd.png"
import localforage from 'localforage';


import CryptoJS from "crypto-js";
import TDInputTemplateBr from "../../Components/TDInputTemplateBr"
import Radiobtn from "../../Components/Radiobtn"

const listOfBranch = [
	{
		label: "Branch",
		value: "B",
	},
	{
		label: "Society",
		value: "P",
	}
]

const DialogBox = React.lazy(() => import("../../Components/DialogBox"))
const SignInPage = () => {
	const navigate = useNavigate()
	const { connectSocket } = useSocket()
	const [loading, setLoading] = useState(false)
	const [userTypeId, setUserTypeId] = useState(0)
	const [branches, setBranches] = useState([])
	const [sessionId, setSessionId] = useState("")
	const [visible, setVisible] = useState(false)
	const [showPassword, setShowPassword] = useState(false);
	const [machineIP, setMachineIP] = useState("")

	// const [captchaAnswer, setCaptchaAnswer] = useState("");
	// const [inputAnswer, setInputAnswer] = useState("");

	// const num1 = Math.floor(Math.random() * 10);
  	// const num2 = Math.floor(Math.random() * 10);

	const [num1, setNum1] = useState(0);
	const [num2, setNum2] = useState(0);
	const [inputAnswer, setInputAnswer] = useState("");
	const [loginMessage, setLoginMessage] = useState("");
	const [loginUserType, setLoginUserType] = useState("");
	const [branch_Society, setBranch_Society] = useState("B")
	const [tenantInfo, setTenantInfo] = useState({
		name: "BANKURA DISTRICT CENTRAL",
		subName: "COOPERATIVE BANK LTD.",
		logoUrl: null
	});

	// Store controller persistently
	const abortControllerRef = useRef(null);

	const SECRET_KEY = 'S!YSN@ESR#GAI$CSS%OYF^TVE&KAS&OWL*UNT(ISO)NTS_PSR+IIT=ESL/IKM*IST!EAD@'

	const onChange = (e) => {
		console.log("radio1 checked", e)
		setBranch_Society(e)
	}

	useEffect(()=>{
		// setCaptchaAnswer(num1 + num2);
		setNum1(Math.floor(Math.random() * 10) + 1);
    	setNum2(Math.floor(Math.random() * 10) + 1);
	},[])


	useEffect(()=>{
		getPublicIP();
	},[loading])

	const getPublicIP = async () => {
	try {
	const res = await axios.get("https://api.ipify.org?format=json");
	setMachineIP(res.data.ip)
	console.log("Public IP: ", res.data.ip);
	} catch (err) {
	console.error(err);
	}
	};

	useEffect(() => {
		setSessionId(generateRandomAlphanumeric(15))
	}, [])

	useEffect(() => {
		const fetchTenantLogo = async () => {
			try {
				const res = await axios.get(`${url}/master/fetch_tenant_logo?tenant_id=1`);
				if (res.data.success && res.data.data.length > 0) {
					const data = res.data.data[0];
					const logoName = data.logo_name || data['logo name'] || "BANKURA DISTRICT CENTRAL COOPERATIVE BANK LTD.";
					
					let mainName = logoName;
					let sub = "";
					
					// Automatically split if it contains 'COOPERATIVE BANK LTD.'
					if (logoName.toUpperCase().includes("COOPERATIVE BANK LTD.")) {
						mainName = logoName.substring(0, logoName.toUpperCase().indexOf("COOPERATIVE BANK LTD.")).trim();
						sub = "COOPERATIVE BANK LTD.";
					}
					
					setTenantInfo({
						name: mainName,
						subName: sub,
						logoUrl: data.logo_url
					});
				}
			} catch (err) {
				console.error("Failed to fetch tenant logo:", err);
			}
		};
		fetchTenantLogo();
	}, []);

	// const encryptPassword = (password) => {
	// return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
	// };

	const encryptText = (text) => {
	return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
	};



	const formik = useFormik({
		initialValues: { user_id: "", password: "", brnch: "" },
		// validationSchema: Yup.object({
		// 	user_id: Yup.string().required("User ID is required"),
		// 	password: Yup.string().required("Password is required"),
		// 	brnch: Yup.string().test(
		// 		"branch-required",
		// 		"Branch is required",
		// 		(value) => {
		// 			if ([2,4, 10, 11].includes(userTypeId)) return Boolean(value)
		// 			return true
		// 		}
		// 	),
		// }),
		validationSchema: Yup.object({
		user_id: Yup.string().required("User ID is required"),
		password: Yup.string().required("Password is required"),
		brnch: Yup.string().when("user_id", {
			is: (val) => val === "9999",
			then: (schema) => schema.required("Branch is required"),
			otherwise: (schema) => schema.notRequired(),
		}),
		}),
		validateOnMount: true,
		
		
		onSubmit: async (values) => {

			const hashedPassword = encryptText(values?.password);
			// console.log(hashedPassword , 'hashedPassword');
			
			setLoading(true)
			// const creds = {
			// 	emp_id: values?.user_id,
			// 	// password: values?.password,
			// 	password: hashedPassword,
			// 	myIP: machineIP,
			// 	app_version: "0",
			// 	flag: "W",
			// 	session_id: sessionId,
			// 	in_out_flag:"I",
			// 	branch_code:values?.brnch
			// }

			const creds = {
				username: values?.user_id,
				password: values?.password,
				user_type: loginUserType,
				branch_id: loginUserType === 'H' ? formik.values.brnch : '',
			}
			
			
			
			if (parseInt(inputAnswer) === num1 + num2) {
			// console.log(creds, 'credscreds');
			handleSignIn(creds, "login")
			} else {
			Message("error", "CAPTCHA incorrect, try again.")
			}
			

			setLoading(false)
		},
	})

	const handleSignIn = async (creds, api_name) =>{

			// forceClearSession()
			await axios
			.post(`${url_bdccb}/${api_name}`, creds)
			.then((res) => {

				var userDtls = res?.data?.user_dtls

				if (res?.data?.success) {
					// console.log(res?.data, 'ggggggggggggggggg', res?.data?.success, 'ok');
					Message('success', res?.data?.msg)
					
					localStorage.setItem("session_id", sessionId)
					localStorage.setItem("server_token", res?.data?.token)
					localStorage.setItem("refresh_token", res?.data?.refresh_token)
					if (loginUserType === 'H' && formik.values.brnch && formik.values.brnch !== '112') {
						localStorage.setItem("login_as_branch_society", branch_Society)
						if (userDtls && userDtls.length > 0) {
							const matchedBrn = branches.find((b) => String(b.code) === String(formik.values.brnch));
							userDtls[0].user_type = branch_Society; // 'B' or 'P'
							userDtls[0].brn_code = formik.values.brnch;
							userDtls[0].branch_type = branch_Society;
							if (matchedBrn?.ccb_branch_code !== undefined) {
								userDtls[0].ccb_branch_code = matchedBrn.ccb_branch_code;
							}
						}
					} else {
						localStorage.removeItem("login_as_branch_society")
					}
					localStorage.setItem("user_details", JSON.stringify(userDtls))

					localforage.setItem('tokenDetails', {
					'token': res?.data?.token,
					}).then(() => {
					}).catch((err) => {
					console.error('Save error:', err);
					});
					
					// Initialize socket connection with employee ID
					connectSocket(userDtls.emp_id)
					
					navigate(routePaths.BM_HOME)
				} else {
					// console.log(res?.data, 'ggggggggggggggggg', res?.data?.msg, 'error');
					Message("error", res?.data?.msg)
				}
			})
			.catch((err) => {
				// Message("error", "Some error on server while logging in...")
			})
	}

	const forceClearSession = async () => {
		const creds = {
			emp_id: formik.values.user_id,
			modified_by: formik.values.user_id,
		}
		try {
			const res = await axios.post(`${url}/clear_session`, creds)
			if (res.data.suc === 1) {
				// Message("success", "Active sessions cleared successfully!")
				formik.handleSubmit()
			} else {
				// console.error("Session clearing failed", res.data.msg)
			}
		} catch (err) {
			console.error(err)
		}
	}

	const handleUserBlur__ = async (e) => {
		formik.handleBlur(e)
		if (e.target.value) {
			// if (abortControllerRef.current) {
			// 		abortControllerRef.current.abort();
			// }
			// const controller = new AbortController();
			// abortControllerRef.current = controller; ,{ signal: controller.signal }
			setLoading(true)
			try {
				const res = await axios.post(`${url}/fetch_emp_type`, {emp_id: e.target.value})
				const id = res.data.msg[0]?.id || 0;
				setUserTypeId(id)
				if ([2,10, 11].includes(id)) {
					const brnRes = await axios.post(`${url}/fetch_brn_assign`, {
						emp_id: e.target.value,
					})
					if (brnRes.data.suc === 1)
						setBranches(
							brnRes.data.msg.map((item) => ({
								code: item.code,
								// name: `${item.name} (${item.code})`,
								name: item.name,
							}))
						)
					else {
						setBranches([])
						Message("error", "No branch assigned to this user!")
					}
				}
				else if(id == 4){
					// If user id is 4 (Super Admin), fetch all branches
					axios
					// .get(`${url}/admin/fetch_branch`)
					.get(`${url}/fetch_branch`)
					.then((res) => {
						if (res.data.suc === 1){
								setBranches(
								res.data.msg.map((item) => ({
									code: item.branch_code,
									// name: `${item.branch_name} (${item.branch_code})`,
									name: item.branch_name,
								}))
							)
						}
						else {
							setBranches([])
							Message("error", "No branch available!")
						}
					})
					.catch(console.error)
				}
			} catch (err) {
				console.error(err);
				if (axios.isCancel(err)) {
					console.log('Request was cancelled');
				} else if (err.name === 'CanceledError') {
					console.log('Request was aborted (AbortController)');
				} else {
					console.error('Error fetching user type:', err);
				}
			} finally {
				setLoading(false);
				// abortControllerRef.current = null; // Clear the controller reference
			}
		}
		else {
			setUserTypeId(0);
			setBranches([]);
			formik.setFieldValue("brnch", "");
		}
	}

	const handleUserBlur = async (e) => {
		
		// console.log('res.data', 'fffffffffffffffffffffff', formik.values.user_id);

		const creds = {
			emp_id: formik.values.user_id,
			// modified_by: formik.values.user_id,
		}
		try {
			const res = await axios.post(`${url_bdccb}/dashboard/fetch_emp_type`, creds)
			
			if (res?.data?.success) {
				// Message("success", "Active sessions cleared successfully!")
				// formik.handleSubmit()
				setLoginUserType(res?.data?.data[0]?.user_type || "")
				if(res?.data?.data[0]?.user_type === 'H'){
					getBranchList()
				}
			} else {
				// console.error("Session clearing failed", res.data.msg)
			}
		} catch (err) {
			console.error(err)
		}
		
	}


	const getBranchList = async (e) => {
		setLoading(true)

		setBranches([])

		// const tokenValue = await getLocalStoreTokenDts(navigate);

		await axios.get(`${url_bdccb}/dashboard/fetch_brn_soc_name`, {
			params: {select_type: branch_Society}
		})
		.then((res) => {

		if (res?.data?.success) {

		console.log(res?.data?.data, 'fffffffffffffffffffffff', formik.values.user_id);
		setBranches(res.data.data.map((item) => ({
		code: item.branch_id,
		// name: `${item.branch_name} (${item.branch_id})`,
		name: item.branch_name,
		ccb_branch_code: item.ccb_branch_code,
		}))
		)
		

		} else {
		// console.log("QQQQQQQQQQQQQQQQ", res?.data)
		// Message('error', res?.data?.msg)
		navigate(routePaths.LANDING)
		localStorage.clear()
		}

		})
		.catch((err) => {
		console.log("?????????????????????", err)
		})

		setLoading(false)
		
	}

	useEffect(() => {
	
	getBranchList()
		
	}, [branch_Society])

	return (
		<div className="flex items-center justify-center min-h-screen bg-slate-800 p-4">
			<div className="relative bg-white rounded-3xl shadow-xl overflow-hidden max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2">
				<div className="p-8 md:p-12 z-10">
					<div className="flex justify-between items-center mb-8">
						<div className="flex items-center space-x-3">
							{tenantInfo.logoUrl ? (
								<div className="flex items-center justify-center bg-white rounded-lg p-1 shadow-sm border border-slate-100">
									<img 
										src={tenantInfo.logoUrl.startsWith('http') || tenantInfo.logoUrl.startsWith('/') ? tenantInfo.logoUrl : `/${tenantInfo.logoUrl}`} 
										alt="Logo" 
										className="h-12 md:h-14 w-auto object-contain"
										onError={() => setTenantInfo(prev => ({...prev, logoUrl: null}))}
									/>
								</div>
							) : (
								<div className="p-2 bg-emerald-100 rounded-lg">
									<AccountBalance className="text-emerald-700" fontSize="large" />
								</div>
							)}
							<div className="flex flex-col justify-center">
								<span className="font-bold text-slate-800 text-lg md:text-xl leading-none tracking-wide">
									{tenantInfo.name}
								</span>
								{tenantInfo.subName && (
									<span className="font-bold text-slate-400 text-xs md:text-sm tracking-widest mt-1">
										{tenantInfo.subName}
									</span>
								)}
							</div>
						</div>
						<nav className="hidden md:flex space-x-6">
							{/* <a
								href={"/"}
								rel="noreferrer"
								className="text-gray-600 hover:text-blue-600"
							>
								<ArrowBackIcon />
							</a> */}
							{/* <NavLink
								to={"/"}
								rel="noreferrer"
								className="text-gray-600 hover:text-blue-600"
							>
								<ArrowBackIcon />
							</NavLink> */}
							
							{/* <NavLink
								className="text-gray-600 hover:text-blue-600"
								to={'https://ssvws.opentech4u.co.in/payroll'}
								target="_blank"
							>
								Payroll
							</NavLink>
							<NavLink
								className="text-gray-600 hover:text-blue-600"
								to={'https://ssvws.opentech4u.co.in/ssvws_fin'}
								target="_blank"
							>
								Finance
							</NavLink> */}
						</nav>
					</div>

					<div className="mb-8 text-center">
						<h1 className="text-2xl font-bold text-green-800">
							Sign into SHG Module
						</h1>
					</div>

					<form onSubmit={formik.handleSubmit} className="space-y-4" autoComplete="off">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<label
									htmlFor="user_id"
									className="block text-sm font-medium text-gray-700 mb-1"
								>
									User ID
								</label>
								<input
									id="user_id"
									name="user_id"
									type="text"
									onChange={formik.handleChange}
									onBlur={handleUserBlur}
									value={formik.values.user_id}
									className="w-full px-4 py-2 bg-slate-100 border border-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
									placeholder="9999"
								/>
								{formik.touched.user_id && formik.errors.user_id && (
									<div className="text-red-500 text-sm">
										{formik.errors.user_id}
									</div>
								)}
							</div>
							<div>
								<label
									htmlFor="password"
									className="block text-sm font-medium text-gray-700 mb-1"
								>
									Password
								</label>
								<div className="relative">
									<input
										id="password"
										name="password"
										type={showPassword ? "text" : "password"}
										onChange={formik.handleChange}
										onBlur={formik.handleBlur}
										value={formik.values.password}
										className="w-full px-4 py-2 pr-10 bg-slate-100 border border-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
										placeholder="••••••••"
									/>
									<div
										className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
										onClick={() => setShowPassword((prev) => !prev)}
									>
										{showPassword ? (
											<VisibilityOff className="text-slate-700" />
										) : (
											<Visibility className="text-slate-700" />
										)}
									</div>
								</div>
								{formik.touched.password && formik.errors.password && (
									<div className="text-red-500 text-sm">
										{formik.errors.password}
									</div>
								)}
							</div>
						</div>

						{/* {[2, 4, 10, 11].includes(userTypeId) && ( */}
						
						{/* {JSON.stringify(branches, 2)} */}

						
						
						{loginUserType && loginUserType === 'H' && (
							<div className="space-y-3">
								<div className="radio_login">
									<Radiobtn
										data={listOfBranch}
										val={branch_Society}
										onChangeVal={(value) => {
											onChange(value)
										}}
									/>
								</div>

								<div>
									<label
										htmlFor="brnch"
										className="block text-sm font-medium text-slate-700 mb-1"
									>
										Choose Branches / Society
									</label>
									{formik.touched.brnch && formik.errors.brnch && (
										<div className="text-red-500 text-sm">
											{formik.errors.brnch}
										</div>
									)}

									<Select
										showSearch
										placeholder="Select a branch"
										value={formik.values.brnch || undefined}
										style={{ width: "100%" }}
										optionFilterProp="children"
										name="brnch"
										onChange={(value) => {
											formik.setFieldValue("brnch", value);
										}}
										onBlur={() => formik.setFieldTouched("brnch", true)}
										filterOption={(input, option) =>
											option?.children?.toLowerCase().includes(input.toLowerCase())
										}
									>
										<Select.Option value="" disabled>
											Select Branches / Society
										</Select.Option>

										{branches.map((opt) => (
											<Select.Option key={opt.code} value={opt.code}>
												{opt.name}
											</Select.Option>
										))}
									</Select>
								</div>
							</div>
						)}
						{/* )} */}

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div style={{display:'flex', alignItems:'center'}}>
						<label>
						CAPTCHA: {num1} + {num2} =
						</label>
						</div>
						<div>
						<input
						type="number"
						value={inputAnswer}
						onChange={(e) => setInputAnswer(e.target.value)}
						required
						className="w-full px-4 py-2 pr-10 bg-slate-100 border border-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
						/>
						</div>
						</div>

						<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<Spin indicator={<LoadingOutlined spin />} spinning={loading}>
							<button
								type="submit"
								disabled={!formik.isValid || loading}
								className="w-full px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg
								 hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2
								  focus:ring-emerald-500 focus:ring-offset-2 cursor-pointer
								  disabled:opacity-50 disabled:cursor-not-allowed
								  disabled:hover:bg-emerald-600 disabled:transition-none shadow-md"
							>
								Sign In
							</button>
							</Spin>
							<button
							type="button"
							className="w-full px-6 py-3 bg-lime-600 text-white font-semibold rounded-lg
							hover:bg-lime-700 transition-colors focus:outline-none focus:ring-2
							focus:ring-lime-500 focus:ring-offset-2 cursor-pointer shadow-md"
							onClick={() => navigate("/signup")}
							>
								Registration
							</button>
							</div>
						
					</form>
				</div>

				<DialogBox
					flag={6}
					visible={visible}
					onPress={() => setVisible(false)}
					onPressYes={forceClearSession}
					onPressNo={() => setVisible(false)}
				/>

				<div className="relative hidden lg:flex items-center justify-center p-6 bg-white rounded-r-3xl overflow-hidden">
					<img
						src={coverPhoto}
						alt="SHG Women Tailoring Enterprise"
						className="w-full h-full object-contain max-h-[520px] rounded-2xl drop-shadow-md"
					/>
				</div>
			</div>
		</div>
	)
}

export default SignInPage
