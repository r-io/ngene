// 1. Need to pull in a list of licenses to be displayed in a table that is searchable
//

import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import Button from 'components/atoms/Button';
import Input from 'components/atoms/Input';
import ToggleSortDirection from 'components/atoms/ToggleSortDirection';
import Spinner from 'components/molecules/Spinner';
import Table from 'components/molecules/Table';
import { TableMapper } from 'components/molecules/Table/Table';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useGetUsersMutation } from 'redux/api/adminAPI';
import { IUserDetails } from 'types/UserLicense';

const Users = () => {
	const router = useRouter();
	const { search: searchParam } = router.query;

	//  Search all
	const [search, setSearch] = useState('');

	// Search individual
	const [searchAssignedAt, setSearchAssignedAt] = useState('');
	const [searchFirstName, setSearchFirstName] = useState('');
	const [searchLastName, setSearchLastName] = useState('');
	const [searchEmail, setSearchEmail] = useState('');
	const [searchLicenseName, setSearchLicenseName] = useState('');
	const [searchID, setSearchID] = useState('');
	const [searchExpiryDate, setSearchExpiryDate] = useState('');
	const [searchStatus, setSearchStatus] = useState('');
	const [cpuWeek, setCpuWeek] = useState('');
	const [cpuMonth, setCpuMonth] = useState('');
	const [cpuYear, setCpuYear] = useState('');

	const [sortByColumn, setSortByColumn] = useState('id');
	const [sortDirection, setSortDirection] = useState('asc');
	const [hasFetched, setHasFetched] = useState(true);

	const [sortAssignedAt, setSortAssignedAt] = useState<boolean | null>(false);
	const [sortFirstName, setSortFirstName] = useState<boolean | null>(null);
	const [sortLastName, setSortLastName] = useState<boolean | null>(null);
	const [sortEmail, setSortEmail] = useState<boolean | null>(null);
	const [sortLicenseName, setSortLicenseName] = useState<boolean | null>(null);
	const [sortID, setSortID] = useState<boolean | null>(null);
	const [sortExpiryDate, setSortExpiryDate] = useState<boolean | null>(null);
	const [sortCpuWeek, setSortCpuWeek] = useState<boolean | null>(null);
	const [sortCpuMonth, setSortCpuMonth] = useState<boolean | null>(null);
	const [sortCpuYear, setSortCpuYear] = useState<boolean | null>(null);

	const [getUsers, { data: licenses, isSuccess: getUserLicensesSuccess }] =
		useGetUsersMutation();

	const handleSearchInput = (searchValue: string) => {
		setHasFetched(false);
	};

	const clearAllSortSettings = () => {
		setSortAssignedAt(null);
		setSortFirstName(null);
		setSortLastName(null);
		setSortEmail(null);
		setSortLicenseName(null);
		setSortID(null);
		setSortExpiryDate(null);
		setSortCpuWeek(null);
		setSortCpuMonth(null);
		setSortCpuYear(null);
	};

	const isSortNull = () => {
		const sorts = [
			sortAssignedAt,
			sortFirstName,
			sortLastName,
			sortEmail,
			sortLicenseName,
			sortID,
			sortExpiryDate,
			sortCpuWeek,
			sortCpuMonth,
			sortCpuYear,
		];

		if (sorts.every((x) => x === null)) {
			return true;
		}

		return false;
	};

	const isSearchEmpty = () => {
		const searches = [
			search,
			searchAssignedAt,
			searchFirstName,
			searchLastName,
			searchEmail,
			cpuWeek,
			searchLicenseName,
			cpuMonth,
			cpuYear,
			searchID,
			searchExpiryDate,
		];

		if (searches.every((x) => x === null)) {
			return true;
		}

		return false;
	};

	// debounced handle of search for text input changes
	// to api calls
	useEffect(() => {
		if (isSearchEmpty() === false) {
			const timer = setTimeout(() => {
				handleSearchInput(search);
			}, 500);
			return () => clearTimeout(timer);
		}
	}, [
		search,
		// Search individual
		searchAssignedAt,
		searchFirstName,
		searchLastName,
		searchEmail,
		cpuWeek,
		searchLicenseName,
		cpuMonth,
		cpuYear,
		searchID,
		searchExpiryDate,
		searchStatus,
	]);

	// non-debounced handle of sort changes to api call
	useEffect(() => {
		if (isSortNull() === false) {
			handleSearchInput(search);
		}
	}, [
		//Sort update
		sortAssignedAt,
		sortFirstName,
		sortLastName,
		sortEmail,
		sortLicenseName,
		sortID,
		sortExpiryDate,
		sortCpuWeek,
		sortCpuMonth,
		sortCpuYear,
	]);

	useEffect(() => {
		// Set search from URL parameter if available
		if (searchParam && typeof searchParam === 'string') {
			setSearch(searchParam);
			handleSearchInput(searchParam);
		}
	}, [searchParam]);

	const handleClearSearch = () => {
		setSearch('');
		setSearchAssignedAt('');
		setSearchFirstName('');
		setSearchLastName('');
		setSearchEmail('');
		setSearchLicenseName('');
		setSearchID('');
		setSearchExpiryDate('');
		setSearchStatus('');
		setCpuWeek('');
		setCpuMonth('');
		setCpuYear('');
	};

	const downloadCSV = () => {
		const csvContent =
			'data:text/csv;charset=utf-8,' +
			'Assigned,FirstName,LastName,Email,Type,Licence ID,Status,CPU hours (week),CPU hours (month),CPU hours (year),Confirmation Status,Confirmation Token,Confirmation URL\n' +
			licenses!
				.map((row) => {
					const assignedAt = row.user?.user_licenses_member?.start_date ?? '-';
					const firstName = row.user?.firstName ?? '-';
					const lastName = row.user?.lastName ?? '-';
					const email = row.user?.email ?? '-';
					const licenseName =
						row.user?.user_licenses_member?.license_name ?? '-';
					const id = row.user?.user_licenses_member?.license_number ?? '-';
					const status = deduceLicenceStatus(
						row.user?.user_licenses_member?.start_date,
						row.user?.user_licenses_member?.expiry_date
					);

					const cpuWeek = row.user?.user_analytic?.cpu_week_hours ?? '-';
					const cpuMonth = row.user?.user_analytic?.cpu_month_hours ?? '-';
					const cpuYear = row.user?.user_analytic?.cpu_year_hours ?? '-';

					// Determine confirmation status
					let confirmationStatus = 'Unknown';
					if (row.user?.confirmed) {
						confirmationStatus = 'Confirmed';
					} else if (row.user?.confirmationToken) {
						confirmationStatus = 'Unconfirmed';
					} else {
						confirmationStatus = 'Failed validation';
					}

					const confirmationToken = row.user?.confirmationToken ?? '-';

					// Create confirmation URL for CSV
					const baseUrl = window.location.origin;
					const confirmationUrl =
						confirmationToken !== '-'
							? `${baseUrl}/confirm-account?email=${encodeURIComponent(
									email
							  )}&token=${encodeURIComponent(confirmationToken)}`
							: '-';

					return [
						assignedAt,
						firstName,
						lastName,
						email,
						licenseName,
						id,
						status,
						cpuWeek,
						cpuMonth,
						cpuYear,
						confirmationStatus,
						confirmationToken,
						confirmationUrl,
					].join(',');
				})
				.join('\n');
		const encodedUri = encodeURI(csvContent);
		const link = document.createElement('a');
		link.setAttribute('href', encodedUri);
		link.setAttribute('download', 'users.csv');
		document.body.appendChild(link); // Required for FF
		link.click();
	};

	useEffect(() => {
		if (hasFetched === false) {
			getUsers({
				sortDirection: sortDirection,
				sortByColumn: sortByColumn,
				searchString: search,
				searchAssignedAt: searchAssignedAt,
				searchFirstName: searchFirstName,
				searchLastName: searchLastName,
				searchEmail: searchEmail,
				searchLicenseName: searchLicenseName,
				searchExpiryDate: searchExpiryDate,
				searchStatus: searchStatus,
				searchID: searchID,
				searchCpuWeek: cpuWeek,
				searchCpuMonth: cpuMonth,
				searchCpuYear: cpuYear,

				// Sort params
				sortByAssignedAt: sortAssignedAt,
				sortByFirstName: sortFirstName,
				sortByLastName: sortLastName,
				sortByEmail: sortEmail,
				sortByLicenseName: sortLicenseName,
				sortByID: sortID,
				sortByExpiryDate: sortExpiryDate,
				sortByCpuWeek: sortCpuWeek,
				sortByCpuMonth: sortCpuMonth,
				sortByCpuYear: sortCpuYear,
			});
			setHasFetched(true);
			return;
		}
	}, [hasFetched]);

	const searchTextClassName =
		'text-sm font-medium text-secondary-700 min-w-32 max-w-32 break-all';

	const searchTextClassNameLarge =
		'text-sm font-medium text-secondary-700 min-w-52 max-w-52 break-all';

	const mapper: TableMapper<IUserDetails> = [
		{
			heading: 'Assigned',
			columnName: 'assignedAt',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortAssignedAt}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortAssignedAt(true);
						} else {
							setSortAssignedAt(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="assignedAt"
					type="text"
					value={searchAssignedAt}
					onChange={setSearchAssignedAt}
				/>
			),

			render: (prop) => `${prop.user.user_licenses_member?.start_date ?? '-'}`,
		},

		{
			heading: 'First Name',
			columnName: 'firstName',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortFirstName}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortFirstName(true);
						} else {
							setSortFirstName(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="firstName"
					type="text"
					value={searchFirstName}
					onChange={setSearchFirstName}
				/>
			),
			render: (prop) => <div>{prop.user.firstName ?? '-'}</div>,
		},
		{
			heading: 'Last Name',
			columnName: 'lastName',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortLastName}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortLastName(true);
						} else {
							setSortLastName(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassName}
					key="lastName"
					type="text"
					value={searchLastName}
					onChange={setSearchLastName}
				/>
			),
			render: (prop) => <div>{prop.user.lastName ?? '-'}</div>,
		},
		{
			heading: 'Email',
			columnName: 'email',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortEmail}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortEmail(true);
						} else {
							setSortEmail(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					className={searchTextClassNameLarge}
					key="email"
					type="text"
					value={searchEmail}
					onChange={setSearchEmail}
				/>
			),
			render: (prop) => <div>{prop.user.email ?? '-'}</div>,
		},

		{
			heading: 'Type',
			columnName: 'license_name',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortLicenseName}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortLicenseName(true);
						} else {
							setSortLicenseName(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					key="licenseName"
					className={searchTextClassName}
					type="text"
					value={searchLicenseName}
					onChange={setSearchLicenseName}
				/>
			),
			render: (prop) => (
				<div>{prop.user.user_licenses_member?.license_name ?? '-'}</div>
			),
		},

		{
			heading: 'Licence ID',
			columnName: 'id',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortID}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortID(true);
						} else {
							setSortID(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => (
				<Input
					key="id"
					className={searchTextClassName}
					type="text"
					value={searchID}
					onChange={setSearchID}
				/>
			),
			render: (prop) => (
				<div>{prop.user.user_licenses_member?.license_number ?? '-'}</div>
			),
		},

		// Status of user:
		// - Active: currently assigned to licence
		// - Unassigned: previously assigned to licence, then unassigned
		// - Expired: previously assigned to licence, then licence expired
		{
			heading: 'Status',
			columnName: 'status',
			renderToggleSort: () => <></>,
			renderSearch: (prop) => <div className="h-[42px]"></div>,
			render: (prop) => (
				<div>
					{deduceLicenceStatus(
						prop.user.user_licenses_member?.createdAt,
						prop.user.user_licenses_member?.expiry_date
					) ?? '-'}
				</div>
			),
		},
		{
			heading: 'CPU hours (week)',
			columnName: 'cpu-hours-week',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortCpuWeek}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortCpuWeek(true);
						} else {
							setSortCpuWeek(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => <div className="h-[42px]"></div>,
			render: (prop) => (
				<div>{prop.user?.user_analytic?.cpu_week_hours?.toFixed(2) ?? '-'}</div>
			),
		},
		{
			heading: 'CPU hours (month)',
			columnName: 'cpu-hours-month',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortCpuMonth}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortCpuMonth(true);
						} else {
							setSortCpuMonth(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => <div className="h-[42px]"></div>,
			render: (prop) => (
				<div>
					{prop.user?.user_analytic?.cpu_month_hours?.toFixed(2) ?? '-'}
				</div>
			),
		},
		{
			heading: 'CPU hours (year)',
			columnName: 'cpu-hours-year',
			renderToggleSort: () => (
				<ToggleSortDirection
					value={sortCpuYear}
					onChange={(value) => {
						clearAllSortSettings();
						if (value == null) {
							setSortCpuYear(true);
						} else {
							setSortCpuYear(!value);
						}
					}}
				/>
			),
			renderSearch: (prop) => <div className="h-[42px]"></div>,
			render: (prop) => (
				<div>{prop.user?.user_analytic?.cpu_year_hours?.toFixed(2) ?? '-'}</div>
			),
		},
		{
			heading: 'Confirmation Link',
			columnName: 'confirmation-link',
			renderToggleSort: () => <></>,
			renderSearch: (prop) => <div className="h-[42px]"></div>,
			render: (prop) => {
				const confirmationToken = prop.user?.confirmationToken;
				const email = prop.user?.email;
				const confirmed = prop.user?.confirmed;

				const copyToClipboard = (token: string) => {
					const confirmationUrl = `${
						window.location.origin
					}/confirm-account?email=${encodeURIComponent(
						email
					)}&token=${encodeURIComponent(token)}`;
					navigator.clipboard.writeText(confirmationUrl);
					alert('Confirmation URL copied to clipboard!');
				};

				if (confirmed) {
					return <div className="text-green-600 font-medium">Confirmed</div>;
				}

				if (confirmationToken) {
					return (
						<div>
							<Button
								className="rounded-lg bg-primary text-white border border-primary py-1 px-2 text-xs"
								type="custom"
								onClick={() => copyToClipboard(confirmationToken)}
							>
								Copy URL
							</Button>
						</div>
					);
				}

				return (
					<div className="text-red-600 font-medium">Failed validation</div>
				);
			},
		},
	];

	const deduceLicenceStatus = (
		startDate: string | undefined,
		expiryDate: string | undefined
	) => {
		// Status of user:
		// - Active: currently assigned to licence
		// - Unassigned: previously assigned to licence, then unassigned
		// - Expired: previously assigned to licence, then licence expired
		if (startDate === undefined || expiryDate === undefined) {
			return 'Unassigned';
		}
		const currentDate = new Date();
		const licenseExpiryDate = new Date(expiryDate);
		if (currentDate > licenseExpiryDate) {
			return 'Expired';
		}
		return 'Active';
	};

	const getRowClassName = (row: IUserDetails) => {
		if (true) {
			return 'hover:bg-primary-100';
		}
		return '';
	};

	const onSortByColumn = (columnName: string, sortDirection: string) => {
		// when sort is called send the column name and direction to the api call

		setSortByColumn(columnName);
		setSortDirection(sortDirection);
		setHasFetched(false);
	};

	return (
		<div className="flex flex-col items-stretch justify-center w-full">
			<div className="flex">
				<Input
					className="w-96"
					type="text"
					value={search}
					onChange={setSearch}
					Icon={MagnifyingGlassIcon}
				/>

				<Button
					className="mx-6 rounded-lg bg-primary text-white border border-primary h-[42px] py-3 mt-1"
					type="custom"
					onClick={handleClearSearch}
				>
					Clear
				</Button>
				<div className="flex-grow"></div>
				<Button
					className=" rounded-lg bg-primary text-white border border-primary h-[42px] py-3 mt-1"
					type="custom"
					onClick={downloadCSV}
				>
					Download
				</Button>
			</div>
			{hasFetched == false && <Spinner />}

			<div className="flex mt-4 overflow-visible">
				{getUserLicensesSuccess == true && licenses != undefined && (
					<Table<IUserDetails>
						data={licenses}
						mapper={mapper}
						rowClassName={getRowClassName}
						sortColumn={(sortByColumn, sortDirection) => {
							onSortByColumn(sortByColumn, sortDirection);
						}}
					/>
				)}
				{(getUserLicensesSuccess == false || licenses == undefined) && (
					<Table<IUserDetails>
						data={[]}
						mapper={mapper}
						rowClassName={getRowClassName}
						sortColumn={(sortByColumn, sortDirection) => {
							onSortByColumn(sortByColumn, sortDirection);
						}}
					/>
				)}
			</div>
		</div>
	);
};

export default Users;
