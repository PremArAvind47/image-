package com.godrej.brokerage.serviceImpl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;

import javax.transaction.Transactional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.godrej.brokerage.dao.SchemeMasterDao;
import com.godrej.brokerage.dao.SchemeSlabDao;
import com.godrej.brokerage.dao.SchemeUniqueLineItemDao;
import com.godrej.brokerage.dao.StoreBrokerageDao;
import com.godrej.brokerage.dao.ViewBookingDao;
import com.godrej.brokerage.entity.BrokerageComputationEntity;
import com.godrej.brokerage.entity.SchemeMasterEntity;
import com.godrej.brokerage.entity.SchemeSlabEntity;
import com.godrej.brokerage.entity.SchemeUniqueLineitemEntity;
import com.godrej.brokerage.entity.ViewBookingEntity;
import com.godrej.brokerage.service.StoreBrokerageService;
import com.godrej.brokerage.utils.Constants;

@Service
@Transactional
public class StoreBrokerageServiceImpl implements StoreBrokerageService {

	@Autowired
	private ViewBookingDao viewBookingDao;

	@Autowired
	private SchemeMasterDao schemeMasterDao;

	@Autowired
	private SchemeUniqueLineItemDao schemeLineitemDao;

	@Autowired
	private SchemeSlabDao schemeSlabDao;

	@Autowired
	private StoreBrokerageDao storeBrokerageDao;

	private static final Logger logger = LoggerFactory.getLogger(StoreBrokerageServiceImpl.class);

	@Override
	// public void storeBrokerage(GetBookingDto getBookingDto) {
	public void storeBrokerage() {

		// List<String> projects =
		// getBookingDto.getProjects().stream().map(ProjectDto::getSfid).collect(Collectors.toList());
		// System.out.println(projects);

		BigDecimal ONE_HUNDRED = new BigDecimal(100);
		BigDecimal ZERO = new BigDecimal(0);

		try {
//			List<SchemeMasterEntity> schemeMstrlist = schemeMasterDao.getScheme(584);
			List<SchemeMasterEntity> schemeMstrlist = schemeMasterDao.getSchemeMaster();

			List<ViewBookingEntity> bookingDtl = null;

			// NEW CODE
			// List<ViewBookingEntity> configBookingDtl = new
			// ArrayList<ViewBookingEntity>();
			List<BrokerageComputationEntity> computation = new ArrayList<BrokerageComputationEntity>();
			// END NEW CODE

			Long schemeMasterId = null;
			Long schemeCategoryId = null;

			if (schemeMstrlist != null) {
				for (int i = 0; i < schemeMstrlist.size(); i++) {

					// String projectid = schemeMstrlist.get(i).getApplicableProjectSfid();
					String towers = schemeMstrlist.get(i).getApplicableTowerSfid();

					List<String> towerList = new ArrayList<String>();

					if (towers != null && !towers.equalsIgnoreCase("null") && !towers.isEmpty()) {

						// For multiple project report

						String[] towerArray = towers.split(",");
//						Collections.addAll(towerList, towerArray);

						for (int h = 0; h < towerArray.length; h++) {
							towerList.add(towerArray[h]);
						}
					}

					// Schedular condition
					Integer schemeInterval = schemeMstrlist.get(i).getSchemeRunInterval();

					// Date after interval
					String dateBefore = schemeMstrlist.get(i).getSchemeNextRunDate().toString();
					SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
					Calendar cal = Calendar.getInstance();
					try {
						cal.setTime(sdf.parse(dateBefore));
					} catch (ParseException e) {
						e.printStackTrace();
					}
					cal.add(Calendar.DAY_OF_MONTH, schemeInterval);
					String dateAfter = sdf.format(cal.getTime());
					// END Date after interval

					Date nextRunWithIntDate = new SimpleDateFormat("yyyy-MM-dd").parse(dateAfter);
					java.sql.Date date = new java.sql.Date(System.currentTimeMillis());
					Date nextRunDate = new SimpleDateFormat("yyyy-MM-dd")
							.parse(schemeMstrlist.get(i).getSchemeNextRunDate().toString());
					Date todayDate = new SimpleDateFormat("yyyy-MM-dd").parse(date.toString());
					Date endDate = new SimpleDateFormat("yyyy-MM-dd")
							.parse(schemeMstrlist.get(i).getSchemeEndDateTime().toString());

					// Catch-up: if the scheme was behind (a missed run), move the next run date to the first
					// interval date after today, so it runs once now and not on every 8-minute cycle.
					int catchUpStep = (schemeInterval != null && schemeInterval > 0) ? schemeInterval : 1;
					while (nextRunWithIntDate.compareTo(todayDate) <= 0) {
						cal.setTime(nextRunWithIntDate);
						cal.add(Calendar.DAY_OF_MONTH, catchUpStep);
						nextRunWithIntDate = new SimpleDateFormat("yyyy-MM-dd").parse(sdf.format(cal.getTime()));
					}

					if (nextRunDate.compareTo(todayDate) <= 0 && nextRunDate.compareTo(endDate) <= 0) {
//					if (true) {
						// Schedular Calculation
						List<ViewBookingEntity> configBookingDtl = new ArrayList<ViewBookingEntity>();

						// Get Slab Data
						List<SchemeSlabEntity> slabList = schemeSlabDao.getSchemeSlab(schemeMstrlist.get(i).getId());
						// END Get Slab Data

						// Get booking
						schemeMasterId = schemeMstrlist.get(i).getId();

						Date schemeStartDate = schemeMstrlist.get(i).getSchemeStartDate();
						Date schemeEndDate = schemeMstrlist.get(i).getSchemeEndDate();

						// bookingDtl =
						// viewBookingDao.getBookingDataScheduler(getBookingDto.getAccount().getSfid(),projects,schemeStartDate,schemeEndDate);
						String dateType = schemeMstrlist.get(i).getDateType();
						if (dateType == null || dateType == "" || dateType.isEmpty()) {
							bookingDtl = viewBookingDao.getBookingDataScheduler(towerList, schemeStartDate,
									schemeEndDate);
						} else {
							if (dateType.equalsIgnoreCase(Constants.BOOKINGDATE)) {
								bookingDtl = viewBookingDao.getBookingDataSchedulerByBookingDate(towerList,
										schemeStartDate, schemeEndDate);
							} else if (dateType.equalsIgnoreCase(Constants.EOIDATE)) {
								bookingDtl = viewBookingDao.getBookingDataSchedulerByEOIDate(towerList, schemeStartDate,
										schemeEndDate);
							} else {
								bookingDtl = viewBookingDao.getBookingDataScheduler(towerList, schemeStartDate,
										schemeEndDate);
							}
						}

						System.out.println("Size of lis is" + bookingDtl.size());
						// END Get booking

						// NEW CODE
						pair sARange[] = new pair[0];
						pair sBRange[] = new pair[0];
						pair sCRange[] = new pair[0];
						pair sDRange[] = new pair[0];
						pair sKRange[] = new pair[0];
						pairSingle sERange[] = new pairSingle[0];
						pairSingle sFRange[] = new pairSingle[0];
						pairSingle sGRange[] = new pairSingle[0];
						pairSingle sHRange[] = new pairSingle[0];
						UnitTypeRange sIRange[] = new UnitTypeRange[0];
						UnitTypeRange sJRange[] = new UnitTypeRange[0];

						long bvTotal = 0;
						long recordCount = 0;

						long bvTotalSF = 0;
						long recordCountSF = 0;

						long unitTypeCpBooking = 0;
						long unitTypeCpBookingSF = 0;

						String bkrPANP = "";
						String bkrPANQ = "";

						String unitTypeP = "";
						String unitTypeQ = "";

						for (int p = 0; p < bookingDtl.size(); p++) {
							ViewBookingEntity bfDtl = new ViewBookingEntity();

							bvTotal = 0;
							recordCount = 0;

							bvTotalSF = 0;
							recordCountSF = 0;

							unitTypeCpBooking = 0;
							unitTypeCpBookingSF = 0;

							Boolean isSlabFinalized = false;
							Boolean isUnitTypeSlabFinalized = false;

							for (int q = 0; q < bookingDtl.size(); q++) {

								boolean schemeForCheck = false;

								bkrPANP = bookingDtl.get(p).getBroker_pan_no__c();

								bkrPANQ = bookingDtl.get(q).getBroker_pan_no__c();

								if (schemeMstrlist.get(i).getSchemeFor().equalsIgnoreCase("group")
										|| (schemeMstrlist.get(i).getSchemeFor().equalsIgnoreCase("individual")
												&& bookingDtl.get(p).getProject_name__c()
														.equals(bookingDtl.get(q).getProject_name__c()))) {
									schemeForCheck = true;
								}

								if (schemeForCheck && bkrPANP != null && bkrPANQ != null && bkrPANP.equals(bkrPANQ)) {

									// if
									// (bookingDtl.get(p).getProject_name__c().equals(bookingDtl.get(q).getProject_name__c())
									// &&
									// bookingDtl.get(p).getPropstrength__broker_account__c().equals(bookingDtl.get(q).getPropstrength__broker_account__c()))
									// {

									bvTotal = bvTotal + bookingDtl.get(q).getPropstrength__total_agreement_amount__c()
											.longValue();
									recordCount++;

									// For SLAB FINALIZATION
									String bookingCPCat = "";
									String bookingCPCatCount = "";

									// isSlabFinalized = false;

									for (int sl = 0; sl < slabList.size(); sl++) {

										if (Boolean.FALSE.equals(isSlabFinalized)) {
											Date regDate = bookingDtl.get(p).getRegistration_date__c();
											Date stampDutyDate = bookingDtl.get(p).getStamp_duty_date__c();
											BigDecimal totalPaymentRealized = bookingDtl.get(p)
													.getTotal_payment_realized_wrt_tav__c();

											String regStatus = "";
											String stampStatus = "";
											String paymentRealizedStatus = "";

											if (bookingDtl.get(p).getBroker_category__c() != null) {
												bookingCPCat = bookingDtl.get(p).getBroker_category__c().toLowerCase()
														.replaceAll("\\s", "");
											} else {
												bookingCPCat = "";
											}

											if (regDate != null && slabList.get(sl).getRegistration().equals("Y")) {
												regStatus = "Y";
											} else {
												regStatus = "N";
											}

											if (stampDutyDate != null && slabList.get(sl).getStampDuty().equals("Y")) {
												stampStatus = "Y";
											} else {
												stampStatus = "N";
											}

											if (totalPaymentRealized != null && totalPaymentRealized
													.compareTo(slabList.get(sl).getReleaseTriggerValue()) >= 0) {
												paymentRealizedStatus = "Y";
											} else {
												paymentRealizedStatus = "N";
											}

											if (slabList.get(sl).getBrokerCategory().toLowerCase().replaceAll("\\s", "")
													.equals(bookingCPCat)
													&& slabList.get(sl).getRegistration().equals(regStatus)
													&& slabList.get(sl).getStampDuty().equals(stampStatus)
													&& paymentRealizedStatus.equals("Y")) {

												isSlabFinalized = true;
											}
										}

										// ----------- SF Count---------------

										Date regDateCount = bookingDtl.get(q).getRegistration_date__c();
										Date stampDutyDateCount = bookingDtl.get(q).getStamp_duty_date__c();
										BigDecimal totalPaymentRealizedCount = bookingDtl.get(q)
												.getTotal_payment_realized_wrt_tav__c();

										String regStatusCount = "";
										String stampStatusCount = "";
										String paymentRealizedStatusCount = "";

										if (bookingDtl.get(q).getBroker_category__c() != null) {
											bookingCPCatCount = bookingDtl.get(q).getBroker_category__c().toLowerCase()
													.replaceAll("\\s", "");
										} else {
											bookingCPCatCount = "";
										}

										if (regDateCount != null && slabList.get(sl).getRegistration().equals("Y")) {
											regStatusCount = "Y";
										} else {
											regStatusCount = "N";
										}

										if (stampDutyDateCount != null && slabList.get(sl).getStampDuty().equals("Y")) {
											stampStatusCount = "Y";
										} else {
											stampStatusCount = "N";
										}

										if (totalPaymentRealizedCount != null && totalPaymentRealizedCount
												.compareTo(slabList.get(sl).getReleaseTriggerValue()) >= 0) {
											paymentRealizedStatusCount = "Y";
										} else {
											paymentRealizedStatusCount = "N";
										}

										if (slabList.get(sl).getBrokerCategory().toLowerCase().replaceAll("\\s", "")
												.equals(bookingCPCatCount)
												&& slabList.get(sl).getRegistration().equals(regStatusCount)
												&& slabList.get(sl).getStampDuty().equals(stampStatusCount)
												&& paymentRealizedStatusCount.equals("Y")) {

											bvTotalSF = bvTotalSF + bookingDtl.get(q)
													.getPropstrength__total_agreement_amount__c().longValue();
											recordCountSF++;

										}
										// ----------- END SF Count---------------

									}
									// END For SLAB FINALIZATION
								}
								unitTypeP = bookingDtl.get(p).getPropstrength__unit_type__c();
								unitTypeQ = bookingDtl.get(q).getPropstrength__unit_type__c();

								if (schemeForCheck && bkrPANP != null && bkrPANQ != null && bkrPANP.equals(bkrPANQ)
										&& unitTypeP.equals(unitTypeQ)) {

									// For SLAB FINALIZATION
									String bookingCPCat = "";
									String bookingCPCatCount = "";

									// isSlabFinalized = false;
									unitTypeCpBooking++;

									for (int sl = 0; sl < slabList.size(); sl++) {

										if (Boolean.FALSE.equals(isUnitTypeSlabFinalized)) {
											Date regDate = bookingDtl.get(p).getRegistration_date__c();
											Date stampDutyDate = bookingDtl.get(p).getStamp_duty_date__c();
											BigDecimal totalPaymentRealized = bookingDtl.get(p)
													.getTotal_payment_realized_wrt_tav__c();

											String regStatus = "";
											String stampStatus = "";
											String paymentRealizedStatus = "";

											if (bookingDtl.get(p).getBroker_category__c() != null) {
												bookingCPCat = bookingDtl.get(p).getBroker_category__c().toLowerCase()
														.replaceAll("\\s", "");
											} else {
												bookingCPCat = "";
											}

											if (regDate != null && slabList.get(sl).getRegistration().equals("Y")) {
												regStatus = "Y";
											} else {
												regStatus = "N";
											}

											if (stampDutyDate != null && slabList.get(sl).getStampDuty().equals("Y")) {
												stampStatus = "Y";
											} else {
												stampStatus = "N";
											}

											if (totalPaymentRealized != null && totalPaymentRealized
													.compareTo(slabList.get(sl).getReleaseTriggerValue()) >= 0) {
												paymentRealizedStatus = "Y";
											} else {
												paymentRealizedStatus = "N";
											}

											if (slabList.get(sl).getBrokerCategory().toLowerCase().replaceAll("\\s", "")
													.equals(bookingCPCat)
													&& slabList.get(sl).getRegistration().equals(regStatus)
													&& slabList.get(sl).getStampDuty().equals(stampStatus)
													&& paymentRealizedStatus.equals("Y")) {

												isUnitTypeSlabFinalized = true;
											}
										}

										// ----------- SF Count---------------

										Date regDateCount = bookingDtl.get(q).getRegistration_date__c();
										Date stampDutyDateCount = bookingDtl.get(q).getStamp_duty_date__c();
										BigDecimal totalPaymentRealizedCount = bookingDtl.get(q)
												.getTotal_payment_realized_wrt_tav__c();

										String regStatusCount = "";
										String stampStatusCount = "";
										String paymentRealizedStatusCount = "";

										if (bookingDtl.get(q).getBroker_category__c() != null) {
											bookingCPCatCount = bookingDtl.get(q).getBroker_category__c().toLowerCase()
													.replaceAll("\\s", "");
										} else {
											bookingCPCatCount = "";
										}

										if (regDateCount != null && slabList.get(sl).getRegistration().equals("Y")) {
											regStatusCount = "Y";
										} else {
											regStatusCount = "N";
										}

										if (stampDutyDateCount != null && slabList.get(sl).getStampDuty().equals("Y")) {
											stampStatusCount = "Y";
										} else {
											stampStatusCount = "N";
										}

										if (totalPaymentRealizedCount != null && totalPaymentRealizedCount
												.compareTo(slabList.get(sl).getReleaseTriggerValue()) >= 0) {
											paymentRealizedStatusCount = "Y";
										} else {
											paymentRealizedStatusCount = "N";
										}

										if (slabList.get(sl).getBrokerCategory().toLowerCase().replaceAll("\\s", "")
												.equals(bookingCPCatCount)
												&& slabList.get(sl).getRegistration().equals(regStatusCount)
												&& slabList.get(sl).getStampDuty().equals(stampStatusCount)
												&& paymentRealizedStatusCount.equals("Y")) {
											unitTypeCpBookingSF++;
										}
										// ----------- END SF Count---------------

									}
									// END For SLAB FINALIZATION

								}

							}

							bfDtl.setId(bookingDtl.get(p).getId());
							bfDtl.setBooking_name(bookingDtl.get(p).getBooking_name());
							bfDtl.setEnq_name(bookingDtl.get(p).getEnq_name());
							bfDtl.setOffer_name(bookingDtl.get(p).getOffer_name());
							bfDtl.setProject_name__c(bookingDtl.get(p).getProject_name__c());
							bfDtl.setTower_name__c(bookingDtl.get(p).getTower_name__c());
							bfDtl.setPropstrength__property_name__c(
									bookingDtl.get(p).getPropstrength__property_name__c());
							bfDtl.setBrokerage(ZERO);
							bfDtl.setBrokerageAmount(ZERO);
							bfDtl.setPropstrength__broker_account__c(
									bookingDtl.get(p).getPropstrength__broker_account__c());
							bfDtl.setPropstrength__total_agreement_amount__c(
									bookingDtl.get(p).getPropstrength__total_agreement_amount__c());

							bfDtl.setTotalCPBooking(BigDecimal.valueOf(recordCount));
							bfDtl.setTotalCPBV(BigDecimal.valueOf(bvTotal));
							bfDtl.setUnitTypeCPBooking(BigDecimal.valueOf(unitTypeCpBooking));

							bfDtl.setPropstrength__unit_type__c(bookingDtl.get(p).getPropstrength__unit_type__c());
							bfDtl.setInternational__c(bookingDtl.get(p).getInternational__c());
							bfDtl.setBroker_pan_no__c(bookingDtl.get(p).getBroker_pan_no__c());

							if (isSlabFinalized) {
								bfDtl.setTotalCPBookingSlabFin(BigDecimal.valueOf(recordCountSF));
								bfDtl.setTotalCPBVSlabFin(BigDecimal.valueOf(bvTotalSF));
								bfDtl.setIsSlabFinalized(true);
							} else {
								bfDtl.setTotalCPBookingSlabFin(ZERO);
								bfDtl.setTotalCPBVSlabFin(ZERO);
								bfDtl.setIsSlabFinalized(false);
							}

							if (isUnitTypeSlabFinalized) {
								bfDtl.setUnitTypeCPBookingSF(BigDecimal.valueOf(unitTypeCpBookingSF));
								bfDtl.setIsUnitTypeSlabFinalized(Boolean.TRUE);
							} else {
								bfDtl.setUnitTypeCPBookingSF(ZERO);
								bfDtl.setIsUnitTypeSlabFinalized(Boolean.FALSE);
							}

							bfDtl.setBookingid(bookingDtl.get(p).getBookingid());
							bfDtl.setBookingsfid(bookingDtl.get(p).getBookingsfid());

							bfDtl.setPropstrength__revised_total_sales_consideration__c(
									bookingDtl.get(p).getPropstrength__revised_total_sales_consideration__c());
							bfDtl.setBm9__c(bookingDtl.get(p).getBm9__c());

							bfDtl.setPropstrength__revised_agreement_amount__c(
									bookingDtl.get(p).getPropstrength__revised_agreement_amount__c());
							bfDtl.setDsr_bv__c(bookingDtl.get(p).getDsr_bv__c());

							configBookingDtl.add(bfDtl);

						}

						// END NEW CODE

						// Line Count
						List<SchemeUniqueLineitemEntity> uniqueLineitem = schemeLineitemDao
								.getUniqueSchemeLineitem(schemeMasterId);

						if (uniqueLineitem != null) {
							for (int j = 0; j < uniqueLineitem.size(); j++) {

								schemeCategoryId = uniqueLineitem.get(j).getScheme_category();

								// Scheme Lineitem
								List<SchemeUniqueLineitemEntity> schemeLineitemlist = schemeLineitemDao
										.getSchemeLineitem(schemeMasterId, schemeCategoryId);

								if (schemeLineitemlist != null) {

									for (int k = 0; k < schemeLineitemlist.size(); k++) {

										/*
										 * if (k == 0) { sARange = new pair[schemeLineitemlist.size()]; sBRange = new
										 * pair[schemeLineitemlist.size()]; sCRange = new
										 * pair[schemeLineitemlist.size()]; sDRange = new
										 * pair[schemeLineitemlist.size()]; sERange = new
										 * pairSingle[schemeLineitemlist.size()]; sFRange = new
										 * pairSingle[schemeLineitemlist.size()]; sGRange = new
										 * pairSingle[schemeLineitemlist.size()]; }
										 */

										// Scheme A
										BigDecimal schmARangBrkrg = BigDecimal.ZERO;
										Long sARangeMin = 0l;
										Long sARangeMax = 0l;
										Long schemeALineitemId, schemeACatId;
										String bvAType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 2) {

											if (k == 0) {
												sARange = new pair[schemeLineitemlist.size()];
											}

											schmARangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sARangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sARangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeALineitemId = schemeLineitemlist.get(k).getId();
											schemeACatId = schemeLineitemlist.get(k).getScheme_category();

											bvAType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sARange[k] = new pair(sARangeMin, sARangeMax, schmARangBrkrg,
													schemeALineitemId, schemeACatId, bvAType);
										}
										// END Scheme A

										// Scheme B
										BigDecimal schmBRangBrkrg = BigDecimal.ZERO;
										Long sBRangeMin = 0l;
										Long sBRangeMax = 0l;
										Long schemeBLineitemId, schemeBCatId;
										String bvBType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 3) {

											if (k == 0) {
												sBRange = new pair[schemeLineitemlist.size()];
											}

											schmBRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sBRangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sBRangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeBLineitemId = schemeLineitemlist.get(k).getId();
											schemeBCatId = schemeLineitemlist.get(k).getScheme_category();

											bvBType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sBRange[k] = new pair(sBRangeMin, sBRangeMax, schmBRangBrkrg,
													schemeBLineitemId, schemeBCatId, bvBType);
										}
										// END Scheme B

										// Scheme C
										BigDecimal schmCRangBrkrg = BigDecimal.ZERO;
										Long sCRangeMin = 0l;
										Long sCRangeMax = 0l;
										Long schemeCLineitemId, schemeCCatId;
										String bvCType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 4) {

											if (k == 0) {
												sCRange = new pair[schemeLineitemlist.size()];
											}

											schmCRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sCRangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sCRangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeCLineitemId = schemeLineitemlist.get(k).getId();
											schemeCCatId = schemeLineitemlist.get(k).getScheme_category();

											bvCType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sCRange[k] = new pair(sCRangeMin, sCRangeMax, schmCRangBrkrg,
													schemeCLineitemId, schemeCCatId, bvCType);
										}
										// END Scheme C

										// Scheme D
										BigDecimal schmDRangBrkrg = BigDecimal.ZERO;
										Long sDRangeMin = 0l;
										Long sDRangeMax = 0l;
										Long schemeDLineitemId, schemeDCatId;
										String bvDType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 5) {

											if (k == 0) {
												sDRange = new pair[schemeLineitemlist.size()];
											}

											schmDRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sDRangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sDRangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeDLineitemId = schemeLineitemlist.get(k).getId();
											schemeDCatId = schemeLineitemlist.get(k).getScheme_category();

											bvDType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sDRange[k] = new pair(sDRangeMin, sDRangeMax, schmDRangBrkrg,
													schemeDLineitemId, schemeDCatId, bvDType);
										}
										// END Scheme D

										// Scheme E
										BigDecimal schmERangBrkrg = BigDecimal.ZERO;
										String sERangeMin = null;
										Long schemeELineitemId, schemeECatId;
										String bvEType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 6) {

											if (k == 0) {
												sERange = new pairSingle[schemeLineitemlist.size()];
											}

											schmERangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sERangeMin = schemeLineitemlist.get(k).getSingle_options();

											schemeELineitemId = schemeLineitemlist.get(k).getId();
											schemeECatId = schemeLineitemlist.get(k).getScheme_category();

											bvEType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sERange[k] = new pairSingle(sERangeMin, schmERangBrkrg, schemeELineitemId,
													schemeECatId, bvEType);
										}
										// END Scheme E

										// Scheme F
										BigDecimal schmFRangBrkrg = BigDecimal.ZERO;
										String sFRangeMin = null;
										Long schemeFLineitemId, schemeFCatId;
										String bvFType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 7) {

											if (k == 0) {
												sFRange = new pairSingle[schemeLineitemlist.size()];
											}

											schmFRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sFRangeMin = schemeLineitemlist.get(k).getSingle_options();

											schemeFLineitemId = schemeLineitemlist.get(k).getId();
											schemeFCatId = schemeLineitemlist.get(k).getScheme_category();

											bvFType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sFRange[k] = new pairSingle(sFRangeMin, schmFRangBrkrg, schemeFLineitemId,
													schemeFCatId, bvFType);
										}
										// END Scheme F

										// Scheme G
										BigDecimal schmGRangBrkrg = BigDecimal.ZERO;
										String sGRangeMin = null;
										Long schemeGLineitemId, schemeGCatId;
										String bvGType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 8) {

											if (k == 0) {
												sGRange = new pairSingle[schemeLineitemlist.size()];
											}

											schmGRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sGRangeMin = schemeLineitemlist.get(k).getSingle_options();

											schemeGLineitemId = schemeLineitemlist.get(k).getId();
											schemeGCatId = schemeLineitemlist.get(k).getScheme_category();

											bvGType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sGRange[k] = new pairSingle(sGRangeMin, schmGRangBrkrg, schemeGLineitemId,
													schemeGCatId, bvGType);
										}
										// END Scheme G

										// Scheme H
										BigDecimal schmHRangBrkrg = BigDecimal.ZERO;
										String sHRangeMin = null;
										Long schemeHLineitemId, schemeHCatId;
										String bvHType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 10) {

											if (k == 0) {
												sHRange = new pairSingle[schemeLineitemlist.size()];
											}

											schmHRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sHRangeMin = schemeLineitemlist.get(k).getSingle_options();

											schemeHLineitemId = schemeLineitemlist.get(k).getId();
											schemeHCatId = schemeLineitemlist.get(k).getScheme_category();

											bvHType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();

											sHRange[k] = new pairSingle(sHRangeMin, schmHRangBrkrg, schemeHLineitemId,
													schemeHCatId, bvHType);

										}
										// END Scheme H

										// Scheme I
										BigDecimal schmIRangBrkrg = BigDecimal.ZERO;
										Long sIRangeMin = 0l;
										Long sIRangeMax = 0l;
										Long schemeILineitemId, schemeICatId;
										String bvIType = "";
										String sIRangeUnitType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 9) {

											if (k == 0) {
												sIRange = new UnitTypeRange[schemeLineitemlist.size()];
											}

											schmIRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sIRangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sIRangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeILineitemId = schemeLineitemlist.get(k).getId();
											schemeICatId = schemeLineitemlist.get(k).getScheme_category();

											bvIType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();
											sIRangeUnitType = schemeLineitemlist.get(k).getSingle_options();
											sIRange[k] = new UnitTypeRange(sIRangeMin, sIRangeMax, sIRangeUnitType,
													schmIRangBrkrg, schemeILineitemId, schemeICatId, bvIType);
										}
										// END Scheme I

										// Scheme J
										BigDecimal schmJRangBrkrg = BigDecimal.ZERO;
										Long sJRangeMin = 0l;
										Long sJRangeMax = 0l;
										Long schemeJLineitemId, schemeJCatId;
										String bvJType = "";
										String sJRangeUnitType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 11) {

											if (k == 0) {
												sJRange = new UnitTypeRange[schemeLineitemlist.size()];
											}

											schmJRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sJRangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sJRangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeJLineitemId = schemeLineitemlist.get(k).getId();
											schemeJCatId = schemeLineitemlist.get(k).getScheme_category();

											bvJType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();
											sJRangeUnitType = schemeLineitemlist.get(k).getSingle_options();
											sJRange[k] = new UnitTypeRange(sJRangeMin, sJRangeMax, sJRangeUnitType,
													schmJRangBrkrg, schemeJLineitemId, schemeJCatId, bvJType);
										}
										// END Scheme J

										// Scheme K
										BigDecimal schmKRangBrkrg = BigDecimal.ZERO;
										Long sKRangeMin = 0l;
										Long sKRangeMax = 0l;
										Long schemeKLineitemId, schemeKCatId;
										String bvKType = "";

										if (schemeLineitemlist.get(k).getScheme_category() == 12) {

											if (k == 0) {
												sKRange = new pair[schemeLineitemlist.size()];
											}

											schmKRangBrkrg = schemeLineitemlist.get(k).getAdditional_brokerage_value();

											sKRangeMin = schemeLineitemlist.get(k).getRange_min().longValue();
											sKRangeMax = schemeLineitemlist.get(k).getRange_max().longValue();

											schemeKLineitemId = schemeLineitemlist.get(k).getId();
											schemeKCatId = schemeLineitemlist.get(k).getScheme_category();

											bvKType = uniqueLineitem.get(j).getBv_agreement_amount_booking_level();
											sKRange[k] = new pair(sKRangeMin, sKRangeMax, schmKRangBrkrg,
													schemeKLineitemId, schemeKCatId, bvKType);
										}
										// END Scheme K

									}
								}
								// END Scheme Lineitem
							}
						}
						// END Line Count

						// schemeMstrlist.get(i).getId()
						// Switch BV

						for (int p = 0; p < configBookingDtl.size(); p++) {

							// New
							List<BrokerageComputationEntity> computationLI = new ArrayList<BrokerageComputationEntity>();

							// END New

							long cpBookingCount = configBookingDtl.get(p).getTotalCPBooking().longValue();

							long cpBookingBV = configBookingDtl.get(p).getTotalCPBV().longValue();

							String unitType = configBookingDtl.get(p).getPropstrength__unit_type__c().trim();
							String interOrDom = "";

							if (configBookingDtl.get(p).getInternational__c() != null
									&& configBookingDtl.get(p).getInternational__c() == true) {
								interOrDom = "International";
							} else {
								interOrDom = "Domestic";
							}

							// Slab Final
							long cpBookingCountSF = configBookingDtl.get(p).getTotalCPBookingSlabFin().longValue();

							long cpBookingBVSF = configBookingDtl.get(p).getTotalCPBVSlabFin().longValue();

							long unitTypeCPbooking = configBookingDtl.get(p).getUnitTypeCPBooking().longValue();

							long unitTypeCPbookingSF = configBookingDtl.get(p).getUnitTypeCPBookingSF().longValue();

							BigDecimal BrkrgAPctSF = BigDecimal.ZERO;
							BigDecimal BrkrgBPctSF = BigDecimal.ZERO;
							BigDecimal BrkrgFPctSF = BigDecimal.ZERO;
							BigDecimal BrkrgHPctSF = BigDecimal.ZERO;
							BigDecimal BrkrgIPctSF = BigDecimal.ZERO;

							BigDecimal BrkrgAAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgBAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgCAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgDAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgEAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgFAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgGAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgHAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgIAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgJAmountSF = BigDecimal.ZERO;
							BigDecimal BrkrgKAmountSF = BigDecimal.ZERO;

							int sAIndexSF = 0;
							int sBIndexSF = 0;
							int sCIndexSF = 0;
							int sDIndexSF = 0;
							int sIIndexSF = 0;
							int sJIndexSF = 0;
							int sKIndexSF = 0;

							// END Slab Final

							BigDecimal BrkrgAPct = BigDecimal.ZERO;
							BigDecimal BrkrgAAmount = BigDecimal.ZERO;

							BigDecimal BrkrgBPct = BigDecimal.ZERO;
							BigDecimal BrkrgFPct = BigDecimal.ZERO;
							BigDecimal BrkrgHPct = BigDecimal.ZERO;
							BigDecimal BrkrgIPct = BigDecimal.ZERO;

							BigDecimal BrkrgBAmount = BigDecimal.ZERO;
							BigDecimal BrkrgCAmount = BigDecimal.ZERO;
							BigDecimal BrkrgDAmount = BigDecimal.ZERO;
							BigDecimal BrkrgEAmount = BigDecimal.ZERO;
							BigDecimal BrkrgFAmount = BigDecimal.ZERO;
							BigDecimal BrkrgGAmount = BigDecimal.ZERO;
							BigDecimal BrkrgHAmount = BigDecimal.ZERO;
							BigDecimal BrkrgIAmount = BigDecimal.ZERO;
							BigDecimal BrkrgJAmount = BigDecimal.ZERO;
							BigDecimal BrkrgKAmount = BigDecimal.ZERO;

							int sAIndex = 0;
							int sBIndex = 0;
							int sCIndex = 0;
							int sDIndex = 0;
							int sEIndex = 0;
							int sFIndex = 0;
							int sGIndex = 0;
							int sHIndex = 0;
							int sIIndex = 0;
							int sJIndex = 0;
							int sKIndex = 0;

							Long schemeACtgryIdSF = null;
							Long schemeALIIdSF = null;
							Long schemeBCtgryIdSF = null;
							Long schemeBLIIdSF = null;
							Long schemeCCtgryIdSF = null;
							Long schemeCLIIdSF = null;
							Long schemeDCtgryIdSF = null;
							Long schemeDLIIdSF = null;
							Long schemeECtgryIdSF = null;
							Long schemeELIIdSF = null;
							Long schemeFCtgryIdSF = null;
							Long schemeFLIIdSF = null;
							Long schemeGCtgryIdSF = null;
							Long schemeGLIIdSF = null;
							Long schemeHCtgryIdSF = null;
							Long schemeHLIIdSF = null;
							Long schemeICtgryIdSF = null;
							Long schemeILIIdSF = null;
							Long schemeJCtgryIdSF = null;
							Long schemeJLIIdSF = null;
							Long schemeKCtgryIdSF = null;
							Long schemeKLIIdSF = null;

							// schemeABrkrgAmount = new BigDecimal(0);

							BigDecimal bvAValue = BigDecimal.ZERO;
							BigDecimal bvBValue = BigDecimal.ZERO;
							BigDecimal bvFValue = BigDecimal.ZERO;
							BigDecimal bvHValue = BigDecimal.ZERO;
							BigDecimal bvIValue = BigDecimal.ZERO;

							if (sARange.length > 0 && sARange[0] != null) {

								bvAValue = getBV(sARange[0].bvType,
										configBookingDtl.get(p).getPropstrength__revised_agreement_amount__c(),
										configBookingDtl.get(p).getBm9__c(), configBookingDtl.get(p).getDsr_bv__c());

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sAIndex = findNumber(sARange, sARange.length, cpBookingCount);

								if (sAIndex != -1) {
									BrkrgAPct = sARange[sAIndex].brokerage;

									// 12/05 New
									schemeACtgryIdSF = sARange[sAIndexSF].schemeCatId;
									schemeALIIdSF = sARange[sAIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgAPct = BigDecimal.ZERO;

									// 12/05 New
									schemeACtgryIdSF = null;
									schemeALIIdSF = null;
									// END 12/05 New
								}

								BrkrgAAmount = bvAValue.multiply(BrkrgAPct).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);

								// Slab final
								sAIndexSF = findNumber(sARange, sARange.length, cpBookingCountSF);

								if (sAIndexSF != -1) {
									BrkrgAPctSF = sARange[sAIndexSF].brokerage;

									schemeACtgryIdSF = sARange[sAIndexSF].schemeCatId;
									schemeALIIdSF = sARange[sAIndexSF].schemeLineitemId;
								} else {
									BrkrgAPctSF = BigDecimal.ZERO;
								}

								BrkrgAAmountSF = bvAValue.multiply(BrkrgAPctSF).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);
								// END Slab final

								compLineItem.setMax_subscheme_eligibility(BrkrgAAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgAAmountSF);
								compLineItem.setScheme_id_line_item(schemeALIIdSF);
								compLineItem.setScheme_category_id(schemeACtgryIdSF);
								compLineItem.setBroker_name("Scheme A");
								compLineItem.setMax_subscheme_eligibility_pct(BrkrgAPct);
								compLineItem.setMilestone_subscheme_achieved_pct(BrkrgAPctSF);
								computationLI.add(compLineItem);

							}

							if (sBRange.length > 0 && sBRange[0] != null) {

								bvBValue = getBV(sBRange[0].bvType,
										configBookingDtl.get(p).getPropstrength__revised_agreement_amount__c(),
										configBookingDtl.get(p).getBm9__c(), configBookingDtl.get(p).getDsr_bv__c());

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sBIndex = findNumber(sBRange, sBRange.length, cpBookingBV);

								if (sBIndex != -1) {
									if (sBRange[sBIndex].schemeLineitemId == 1454) {
										System.err.println("BrkrgBPct " + BrkrgBPct);
									}
									BrkrgBPct = sBRange[sBIndex].brokerage;

									// 12/05 New
									schemeBCtgryIdSF = sBRange[sBIndexSF].schemeCatId;
									schemeBLIIdSF = sBRange[sBIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgBPct = BigDecimal.ZERO;

									// 12/05 New
									schemeBCtgryIdSF = null;
									schemeBLIIdSF = null;
									// END 12/05 New
								}

								BrkrgBAmount = bvBValue.multiply(BrkrgBPct).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);

								// Slab final
								sBIndexSF = findNumber(sBRange, sBRange.length, cpBookingBVSF);

								if (sBIndexSF != -1) {
									BrkrgBPctSF = sBRange[sBIndexSF].brokerage;
									schemeBCtgryIdSF = sBRange[sBIndexSF].schemeCatId;
									schemeBLIIdSF = sBRange[sBIndexSF].schemeLineitemId;
								} else {
									BrkrgBPctSF = BigDecimal.ZERO;
								}

								BrkrgBAmountSF = bvBValue.multiply(BrkrgBPctSF).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);
								// END Slab final

								compLineItem.setMax_subscheme_eligibility(BrkrgBAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgBAmountSF);
								compLineItem.setScheme_id_line_item(schemeBLIIdSF);
								compLineItem.setScheme_category_id(schemeBCtgryIdSF);
								compLineItem.setBroker_name("Scheme B");
								compLineItem.setMax_subscheme_eligibility_pct(BrkrgBPct);
								compLineItem.setMilestone_subscheme_achieved_pct(BrkrgBPctSF);
								computationLI.add(compLineItem);
							}

							if (sCRange.length > 0 && sCRange[0] != null) {

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sCIndex = findNumber(sCRange, sCRange.length, cpBookingCount);

								if (sCIndex != -1) {
									BrkrgCAmount = sCRange[sCIndex].brokerage;

									// 12/05 New
									schemeCCtgryIdSF = sCRange[sCIndexSF].schemeCatId;
									schemeCLIIdSF = sCRange[sCIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgCAmount = BigDecimal.ZERO;

									// 12/05 New
									schemeCCtgryIdSF = null;
									schemeCLIIdSF = null;
									// END 12/05 New
								}

								if (cpBookingCount > 0 && BrkrgCAmount.compareTo(BigDecimal.ZERO) > 0) {
									BrkrgCAmount = BrkrgCAmount.divide(BigDecimal.valueOf(cpBookingCount), 4,
											RoundingMode.HALF_UP);
								} else {
									BrkrgCAmount = BigDecimal.ZERO;
								}

								// Slab final
								sCIndexSF = findNumber(sCRange, sCRange.length, cpBookingCountSF);

								if (sCIndexSF != -1) {
									BrkrgCAmountSF = sCRange[sCIndexSF].brokerage;
									schemeCCtgryIdSF = sCRange[sCIndexSF].schemeCatId;
									schemeCLIIdSF = sCRange[sCIndexSF].schemeLineitemId;
								} else {
									BrkrgCAmountSF = BigDecimal.ZERO;
								}

								if (cpBookingCountSF > 0 && BrkrgCAmountSF.compareTo(BigDecimal.ZERO) > 0) {
									BrkrgCAmountSF = BrkrgCAmountSF.divide(BigDecimal.valueOf(cpBookingCountSF), 4,
											RoundingMode.HALF_UP);
								} else {
									BrkrgCAmountSF = BigDecimal.ZERO;
								}
								// END Slab final

								compLineItem.setMax_subscheme_eligibility(BrkrgCAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgCAmountSF);
								compLineItem.setScheme_id_line_item(schemeCLIIdSF);
								compLineItem.setScheme_category_id(schemeCCtgryIdSF);
								compLineItem.setBroker_name("Scheme C");
								compLineItem.setMax_subscheme_eligibility_pct(ZERO);
								compLineItem.setMilestone_subscheme_achieved_pct(ZERO);
								computationLI.add(compLineItem);
							}

							if (sDRange.length > 0 && sDRange[0] != null) {

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sDIndex = findNumber(sDRange, sDRange.length, cpBookingBV);

								if (sDIndex != -1) {
									BrkrgDAmount = sDRange[sDIndex].brokerage;

									// 12/05 New
									schemeDCtgryIdSF = sDRange[sDIndexSF].schemeCatId;
									schemeDLIIdSF = sDRange[sDIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgDAmount = BigDecimal.ZERO;

									// 12/05 New
									schemeDCtgryIdSF = null;
									schemeDLIIdSF = null;
									// END 12/05 New
								}

								if (cpBookingCount > 0 && BrkrgDAmount.compareTo(BigDecimal.ZERO) > 0) {
									BrkrgDAmount = BrkrgDAmount.divide(BigDecimal.valueOf(cpBookingCount), 4,
											RoundingMode.HALF_UP);
								} else {
									BrkrgDAmount = BigDecimal.ZERO;
								}

								// Slab Final
								sDIndexSF = findNumber(sDRange, sDRange.length, cpBookingBVSF);

								if (sDIndexSF != -1) {
									BrkrgDAmountSF = sDRange[sDIndexSF].brokerage;
									schemeDCtgryIdSF = sDRange[sDIndexSF].schemeCatId;
									schemeDLIIdSF = sDRange[sDIndexSF].schemeLineitemId;
								} else {
									BrkrgDAmountSF = BigDecimal.ZERO;
								}

								if (cpBookingCount > 0 && BrkrgDAmountSF.compareTo(BigDecimal.ZERO) > 0) {
									BrkrgDAmountSF = BrkrgDAmountSF.divide(BigDecimal.valueOf(cpBookingCountSF), 4,
											RoundingMode.HALF_UP);
								} else {
									BrkrgDAmountSF = BigDecimal.ZERO;
								}
								// END Slab Final

								compLineItem.setMax_subscheme_eligibility(BrkrgDAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgDAmountSF);
								compLineItem.setScheme_id_line_item(schemeDLIIdSF);
								compLineItem.setScheme_category_id(schemeDCtgryIdSF);
								compLineItem.setBroker_name("Scheme D");
								compLineItem.setMax_subscheme_eligibility_pct(ZERO);
								compLineItem.setMilestone_subscheme_achieved_pct(ZERO);

								computationLI.add(compLineItem);
							}

							if (sERange.length > 0 && sERange[0] != null) {

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sEIndex = findSingle(sERange, unitType);

								if (sEIndex != -1) {
									BrkrgEAmount = sERange[sEIndex].brokerage;

									// 12/05 New
									schemeECtgryIdSF = sERange[sEIndex].schemeCatId;
									schemeELIIdSF = sERange[sEIndex].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgEAmount = BigDecimal.ZERO;

									// 12/05 New
									schemeECtgryIdSF = null;
									schemeELIIdSF = null;
									// END 12/05 New
								}

								if (BrkrgEAmount.compareTo(BigDecimal.ZERO) > 0) {
									// BrkrgEAmount = BrkrgEAmount.divide(BigDecimal.valueOf(cpBookingCount), 4,
									// RoundingMode.HALF_UP);
								} else {
									BrkrgEAmount = BigDecimal.ZERO;
								}

								if (configBookingDtl.get(p).getIsSlabFinalized()) {
									BrkrgEAmountSF = BrkrgEAmount;
									if (sEIndex != -1) {
										schemeECtgryIdSF = sERange[sEIndex].schemeCatId;
										schemeELIIdSF = sERange[sEIndex].schemeLineitemId;
									}
								} else {
									BrkrgEAmountSF = BigDecimal.ZERO;
								}

								compLineItem.setMax_subscheme_eligibility(BrkrgEAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgEAmountSF);
								compLineItem.setScheme_id_line_item(schemeELIIdSF);
								compLineItem.setScheme_category_id(schemeECtgryIdSF);
								compLineItem.setBroker_name("Scheme E");
								compLineItem.setMax_subscheme_eligibility_pct(ZERO);
								compLineItem.setMilestone_subscheme_achieved_pct(ZERO);
								computationLI.add(compLineItem);
							}

							if (sFRange.length > 0 && sFRange[0] != null) {

								bvFValue = getBV(sFRange[0].bvType,
										configBookingDtl.get(p).getPropstrength__revised_agreement_amount__c(),
										configBookingDtl.get(p).getBm9__c(), configBookingDtl.get(p).getDsr_bv__c());

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sFIndex = findSingle(sFRange, interOrDom);

								if (sFIndex != -1) {
									BrkrgFPct = sFRange[sFIndex].brokerage;

									// 12/05 New
									schemeFCtgryIdSF = sFRange[sFIndex].schemeCatId;
									schemeFLIIdSF = sFRange[sFIndex].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgFPct = BigDecimal.ZERO;

									// 12/05 New
									schemeFCtgryIdSF = null;
									schemeFLIIdSF = null;
									// END 12/05 New
								}

								BrkrgFAmount = bvFValue.multiply(BrkrgFPct).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);

								if (BrkrgFAmount.compareTo(BigDecimal.ZERO) > 0) {
									// BrkrgFAmount = BrkrgFAmount.divide(BigDecimal.valueOf(cpBookingCount), 4,
									// RoundingMode.HALF_UP);
								} else {
									BrkrgFAmount = BigDecimal.ZERO;
								}

								if (configBookingDtl.get(p).getIsSlabFinalized()) {
									BrkrgFAmountSF = BrkrgFAmount;
									BrkrgFPctSF = BrkrgFPct;
									if (sFIndex != -1) {
										schemeFCtgryIdSF = sFRange[sFIndex].schemeCatId;
										schemeFLIIdSF = sFRange[sFIndex].schemeLineitemId;
									}
								} else {
									BrkrgFAmountSF = BigDecimal.ZERO;
									BrkrgFPctSF = BigDecimal.ZERO;
								}

								compLineItem.setMax_subscheme_eligibility(BrkrgFAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgFAmountSF);
								compLineItem.setScheme_id_line_item(schemeFLIIdSF);
								compLineItem.setScheme_category_id(schemeFCtgryIdSF);
								compLineItem.setBroker_name("Scheme F");
								compLineItem.setMax_subscheme_eligibility_pct(BrkrgFPct);
								compLineItem.setMilestone_subscheme_achieved_pct(BrkrgFPctSF);
								computationLI.add(compLineItem);
							}

							if (sGRange.length > 0 && sGRange[0] != null) {

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sGIndex = findSingle(sGRange, interOrDom);

								if (sGIndex != -1) {
									BrkrgGAmount = sGRange[sGIndex].brokerage;

									// 12/05 New
									schemeGCtgryIdSF = sGRange[sGIndex].schemeCatId;
									schemeGLIIdSF = sGRange[sGIndex].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgGAmount = BigDecimal.ZERO;

									// 12/05 New
									schemeGCtgryIdSF = null;
									schemeGLIIdSF = null;
									// END 12/05 New
								}

								if (BrkrgGAmount.compareTo(BigDecimal.ZERO) > 0) {
									// BrkrgGAmount = BrkrgGAmount.divide(BigDecimal.valueOf(cpBookingCount), 4,
									// RoundingMode.HALF_UP);
								} else {
									BrkrgGAmount = BigDecimal.ZERO;
								}

								if (configBookingDtl.get(p).getIsSlabFinalized()) {
									BrkrgGAmountSF = BrkrgGAmount;
									if (sGIndex != -1) {
										schemeGCtgryIdSF = sGRange[sGIndex].schemeCatId;
										schemeGLIIdSF = sGRange[sGIndex].schemeLineitemId;
									}
								} else {
									BrkrgGAmountSF = BigDecimal.ZERO;
								}

								compLineItem.setMax_subscheme_eligibility(BrkrgGAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgGAmountSF);
								compLineItem.setScheme_id_line_item(schemeGLIIdSF);
								compLineItem.setScheme_category_id(schemeGCtgryIdSF);
								compLineItem.setBroker_name("Scheme G");

								// 12/05 New
								compLineItem.setMax_subscheme_eligibility_pct(ZERO);
								compLineItem.setMilestone_subscheme_achieved_pct(ZERO);
								// END 12/05 New

								computationLI.add(compLineItem);
							}

							if (sHRange.length > 0 && sHRange[0] != null) {

								bvHValue = getBV(sHRange[0].bvType,
										configBookingDtl.get(p).getPropstrength__revised_agreement_amount__c(),
										configBookingDtl.get(p).getBm9__c(), configBookingDtl.get(p).getDsr_bv__c());
								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();
								sHIndex = findSingle(sHRange, unitType);

								if (sHIndex != -1) {

									// need to calculate
									BrkrgHPct = sHRange[sHIndex].brokerage;

									// 12/05 New
									schemeHCtgryIdSF = sHRange[sHIndex].schemeCatId;
									schemeHLIIdSF = sHRange[sHIndex].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgHPct = BigDecimal.ZERO;

									// 12/05 New
									schemeHCtgryIdSF = null;
									schemeHLIIdSF = null;
									// END 12/05 New
								}
								BrkrgHAmount = bvHValue.multiply(BrkrgHPct).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);
								if (BrkrgHAmount.compareTo(BigDecimal.ZERO) > 0) {
									// BrkrgEAmount = BrkrgEAmount.divide(BigDecimal.valueOf(cpBookingCount), 4,
									// RoundingMode.HALF_UP);
								} else {
									BrkrgHAmount = BigDecimal.ZERO;
								}

								if (configBookingDtl.get(p).getIsSlabFinalized()) {
									BrkrgHAmountSF = BrkrgHAmount;
									BrkrgHPctSF = BrkrgHPct;
									if (sHIndex != -1) {
										schemeHCtgryIdSF = sHRange[sHIndex].schemeCatId;
										schemeHLIIdSF = sHRange[sHIndex].schemeLineitemId;
									}
								} else {
									BrkrgHAmountSF = BigDecimal.ZERO;
								}

								compLineItem.setMax_subscheme_eligibility(BrkrgHAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgHAmountSF);
								compLineItem.setScheme_id_line_item(schemeHLIIdSF);
								compLineItem.setScheme_category_id(schemeHCtgryIdSF);
								compLineItem.setBroker_name("Scheme H");
								compLineItem.setMax_subscheme_eligibility_pct(BrkrgHPct);
								compLineItem.setMilestone_subscheme_achieved_pct(BrkrgHPctSF);
								computationLI.add(compLineItem);

							}

							if (sIRange.length > 0 && sIRange[0] != null) {

								bvIValue = getBV(sIRange[0].bvType,
										configBookingDtl.get(p).getPropstrength__revised_agreement_amount__c(),
										configBookingDtl.get(p).getBm9__c(), configBookingDtl.get(p).getDsr_bv__c());

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sIIndex = findRange(sIRange, sIRange.length, unitTypeCPbooking, unitType);

								if (sIIndex != -1) {
									BrkrgIPct = sIRange[sIIndex].brokerage;

									// 12/05 New
									schemeICtgryIdSF = sIRange[sIIndexSF].schemeCatId;
									schemeILIIdSF = sIRange[sIIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgIPct = BigDecimal.ZERO;

									// 12/05 New
									schemeICtgryIdSF = null;
									schemeILIIdSF = null;
									// END 12/05 New
								}

								BrkrgIAmount = bvIValue.multiply(BrkrgIPct).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);

								// Slab final
								sIIndexSF = findRange(sIRange, sIRange.length, unitTypeCPbookingSF, unitType);

								if (sIIndexSF != -1) {
									BrkrgIPctSF = sIRange[sIIndexSF].brokerage;

									schemeICtgryIdSF = sIRange[sIIndexSF].schemeCatId;
									schemeILIIdSF = sIRange[sIIndexSF].schemeLineitemId;
								} else {
									BrkrgIPctSF = BigDecimal.ZERO;
								}

								BrkrgIAmountSF = bvIValue.multiply(BrkrgIPctSF).divide(ONE_HUNDRED, 4,
										RoundingMode.HALF_UP);
								compLineItem.setMax_subscheme_eligibility(BrkrgIAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgIAmountSF);
								compLineItem.setScheme_id_line_item(schemeILIIdSF);
								compLineItem.setScheme_category_id(schemeICtgryIdSF);
								compLineItem.setBroker_name("Scheme I");
								compLineItem.setMax_subscheme_eligibility_pct(BrkrgIPct);
								compLineItem.setMilestone_subscheme_achieved_pct(BrkrgIPctSF);
								computationLI.add(compLineItem);
							}

							if (sJRange.length > 0 && sJRange[0] != null) {

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sJIndex = findRange(sJRange, sJRange.length, unitTypeCPbooking, unitType);

								if (sJIndex != -1) {
									BrkrgJAmount = sJRange[sJIndex].brokerage;

									// 12/05 New
									schemeJCtgryIdSF = sJRange[sJIndexSF].schemeCatId;
									schemeJLIIdSF = sJRange[sJIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgJAmount = BigDecimal.ZERO;

									// 12/05 New
									schemeJCtgryIdSF = null;
									schemeJLIIdSF = null;
									// END 12/05 New
								}

								// Slab final
								sJIndexSF = findRange(sJRange, sJRange.length, unitTypeCPbookingSF, unitType);

								if (sJIndexSF != -1) {
									BrkrgJAmountSF = sJRange[sJIndexSF].brokerage;
									schemeJCtgryIdSF = sJRange[sJIndexSF].schemeCatId;
									schemeJLIIdSF = sJRange[sJIndexSF].schemeLineitemId;
								} else {
									BrkrgJAmountSF = BigDecimal.ZERO;
								}

								compLineItem.setMax_subscheme_eligibility(BrkrgJAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgJAmountSF);
								compLineItem.setScheme_id_line_item(schemeJLIIdSF);
								compLineItem.setScheme_category_id(schemeJCtgryIdSF);
								compLineItem.setBroker_name("Scheme J");
								compLineItem.setMax_subscheme_eligibility_pct(ZERO);
								compLineItem.setMilestone_subscheme_achieved_pct(ZERO);
								computationLI.add(compLineItem);
							}

							if (sKRange.length > 0 && sKRange[0] != null) {

								BrokerageComputationEntity compLineItem = new BrokerageComputationEntity();

								sKIndex = findNumber(sKRange, sKRange.length, cpBookingCount);

								if (sKIndex != -1) {
									BrkrgKAmount = sKRange[sKIndex].brokerage;

									// 12/05 New
									schemeKCtgryIdSF = sKRange[sKIndexSF].schemeCatId;
									schemeKLIIdSF = sKRange[sKIndexSF].schemeLineitemId;
									// END 12/05 New

								} else {
									BrkrgKAmount = BigDecimal.ZERO;

									// 12/05 New
									schemeKCtgryIdSF = null;
									schemeKLIIdSF = null;
									// END 12/05 New
								}

								// Slab final
								sKIndexSF = findNumber(sKRange, sKRange.length, cpBookingCountSF);

								if (sKIndexSF != -1) {
									BrkrgKAmountSF = sKRange[sKIndexSF].brokerage;
									schemeKCtgryIdSF = sKRange[sKIndexSF].schemeCatId;
									schemeKLIIdSF = sKRange[sKIndexSF].schemeLineitemId;
								} else {
									BrkrgKAmountSF = BigDecimal.ZERO;
								}

								// END Slab final

								compLineItem.setMax_subscheme_eligibility(BrkrgKAmount);
								compLineItem.setMilestone_subscheme_achieved(BrkrgKAmountSF);
								compLineItem.setScheme_id_line_item(schemeKLIIdSF);
								compLineItem.setScheme_category_id(schemeKCtgryIdSF);
								compLineItem.setBroker_name("Scheme K");
								compLineItem.setMax_subscheme_eligibility_pct(ZERO);
								compLineItem.setMilestone_subscheme_achieved_pct(ZERO);
								computationLI.add(compLineItem);
							}

							Timestamp timestamp = new Timestamp(System.currentTimeMillis());
//							System.out.println(timestamp); // 2021-03-24 17:12:03.311

							for (int bc = 0; bc < computationLI.size(); bc++) {
								BrokerageComputationEntity compDtl = new BrokerageComputationEntity();

								compDtl.setBooking_id(Long.valueOf(configBookingDtl.get(p).getBookingid()));
								compDtl.setBooking_sfid(configBookingDtl.get(p).getBookingsfid());
								compDtl.setBroker_name(computationLI.get(bc).getBroker_name());
								compDtl.setCreateddate(timestamp);

								compDtl.setMax_eligibility(BrkrgAAmount.add(BrkrgBAmount).add(BrkrgCAmount)
										.add(BrkrgDAmount).add(BrkrgEAmount).add(BrkrgFAmount).add(BrkrgGAmount)
										.add(BrkrgHAmount).add(BrkrgIAmount).add(BrkrgJAmount).add(BrkrgKAmount));

								compDtl.setMilestone_amount_achieved(BrkrgAAmountSF.add(BrkrgBAmountSF)
										.add(BrkrgCAmountSF).add(BrkrgDAmountSF).add(BrkrgEAmountSF).add(BrkrgFAmountSF)
										.add(BrkrgGAmountSF).add(BrkrgHAmountSF).add(BrkrgIAmountSF).add(BrkrgJAmountSF)
										.add(BrkrgKAmountSF));
								compDtl.setScheme_id(schemeMstrlist.get(i).getId());
								compDtl.setScheme_id_line_item(computationLI.get(bc).getScheme_id_line_item());
								compDtl.setScheme_category_id(computationLI.get(bc).getScheme_category_id());
								compDtl.setMax_subscheme_eligibility(
										computationLI.get(bc).getMax_subscheme_eligibility());
								compDtl.setMilestone_subscheme_achieved(
										computationLI.get(bc).getMilestone_subscheme_achieved());
								compDtl.setBrokersfid(configBookingDtl.get(p).getPropstrength__broker_account__c());
								compDtl.setBroker_pan(configBookingDtl.get(p).getBroker_pan_no__c());

								compDtl.setMax_subscheme_eligibility_pct(
										computationLI.get(bc).getMax_subscheme_eligibility_pct());
								compDtl.setMilestone_subscheme_achieved_pct(
										computationLI.get(bc).getMilestone_subscheme_achieved_pct());
								compDtl.setMax_eligibility_pct(BrkrgAPct.add(BrkrgBPct).add(BrkrgFPct).add(BrkrgIPct).add(BrkrgHPct));
								compDtl.setMilestone_amount_achieved_pct(
										BrkrgAPctSF.add(BrkrgBPctSF).add(BrkrgFPctSF).add(BrkrgIPctSF).add(BrkrgHPctSF));

								computation.add(compDtl);
							}

//							System.out.println("COMP SIZE : " + computationLI.size());

							/*
							 * bfDtl.setId(configBookingDtl.get(p).getId());
							 * bfDtl.setBooking_name(configBookingDtl.get(p).getBooking_name());
							 * bfDtl.setEnq_name(configBookingDtl.get(p).getEnq_name());
							 * bfDtl.setOffer_name(configBookingDtl.get(p).getOffer_name());
							 * bfDtl.setProject_name__c(configBookingDtl.get(p).getProject_name__c());
							 * bfDtl.setTower_name__c(configBookingDtl.get(p).getTower_name__c());
							 * bfDtl.setPropstrength__property_name__c(configBookingDtl.get(p).
							 * getPropstrength__property_name__c());
							 * bfDtl.setBrokerage(BrkrgAPct.add(BrkrgBPct).add(BrkrgFPct));
							 * bfDtl.setBrokerageAmount(BrkrgAAmount.add(BrkrgBAmount).add(BrkrgCAmount).add
							 * (BrkrgDAmount).add(BrkrgEAmount).add(BrkrgFAmount).add(BrkrgGAmount));
							 * bfDtl.setBrokerageSlabFin(BrkrgAPctSF.add(BrkrgBPctSF).add(BrkrgFPctSF));
							 * bfDtl.setBrokerageAmountSlabFin(BrkrgAAmountSF.add(BrkrgBAmountSF).add(
							 * BrkrgCAmountSF).add(BrkrgDAmountSF).add(BrkrgEAmountSF).add(BrkrgFAmountSF).
							 * add(BrkrgGAmountSF));
							 * bfDtl.setPropstrength__broker_account__c(configBookingDtl.get(p).
							 * getPropstrength__broker_account__c());
							 * bfDtl.setPropstrength__total_agreement_amount__c(configBookingDtl.get(p).
							 * getPropstrength__total_agreement_amount__c());
							 * bfDtl.setTotalCPBooking(configBookingDtl.get(p).getTotalCPBooking());
							 * bfDtl.setTotalCPBV(configBookingDtl.get(p).getTotalCPBV());
							 * bfDtl.setTotalCPBookingSlabFin(configBookingDtl.get(p).
							 * getTotalCPBookingSlabFin());
							 * bfDtl.setTotalCPBVSlabFin(configBookingDtl.get(p).getTotalCPBVSlabFin());
							 * bfDtl.setPropstrength__unit_type__c(configBookingDtl.get(p).
							 * getPropstrength__unit_type__c());
							 * 
							 * configFinalBookingDtl.add(bfDtl);
							 */

						}

						storeBrokerageDao.updateBrokerage(schemeMstrlist.get(i).getId());

						// change by naman
						schemeMasterDao.updateScheme(schemeMstrlist.get(i).getId(), nextRunWithIntDate);

					}
					// END Schedular Calculation

					/*
					 * if (nextRunWithIntDate.compareTo(endDate) >= 0) {
					 * System.out.println("Next run date = next run date");
					 * schemeMasterDao.updateScheme(schemeMstrlist.get(i).getId(), nextRunDate); }
					 * else { System.out.println("Scheme next run date = next run date + interval");
					 * schemeMasterDao.updateScheme(schemeMstrlist.get(i).getId(),
					 * nextRunWithIntDate); }
					 */

					// change by naman

					// schemeMasterDao.updateScheme(schemeMstrlist.get(i).getId(),
					// nextRunWithIntDate);

				}
				// END Schedular condition

			}
			// List<ViewBookingEntity> bookingDtl =
			// viewBookingDao.getBookingDataScheduler("Region");

			System.out.println("Computation Insert Start");

			storeBrokerageDao.saveAll(computation);

			System.out.println("Computation Insert END");

			/*
			 * configFinalBookingDtl.forEach(data -> { bookingList.add(modelMapper.map(data,
			 * ViewBookingDto.class)); });
			 */

		} catch (Exception e) {
			e.printStackTrace();
			logger.error(e.getMessage());
		}

		// return bookingList;
	}

	static class pair {
		long first, second;
		BigDecimal brokerage = BigDecimal.ZERO;
		Long schemeLineitemId, schemeCatId;
		String bvType;

		public pair(long first, long second, BigDecimal brokerage, Long schemeLineitemId, Long schemeCatId,
				String bvType) {
			this.first = first;
			this.second = second;
			this.brokerage = brokerage;
			this.schemeLineitemId = schemeLineitemId;
			this.schemeCatId = schemeCatId;
			this.bvType = bvType;
		}

		@Override
		public String toString() {
			return "pair [first=" + first + ", second=" + second + ", brokerage=" + brokerage + ", schemeLineitemId="
					+ schemeLineitemId + ", schemeCatId=" + schemeCatId + ", bvType=" + bvType + "]";
		}
	}

	// Scheme E - Unit Type
	static class pairSingle {
		String singleType;
		BigDecimal brokerage = BigDecimal.ZERO;
		Long schemeLineitemId, schemeCatId;
		String bvType;

		public pairSingle(String singleType, BigDecimal brokerage, Long schemeLineitemId, Long schemeCatId,
				String bvType) {
			this.singleType = singleType;
			this.brokerage = brokerage;
			this.schemeLineitemId = schemeLineitemId;
			this.schemeCatId = schemeCatId;
			this.bvType = bvType;
		}

		@Override
		public String toString() {
			return "pairSingle [singleType=" + singleType + ", brokerage=" + brokerage + ", schemeLineitemId="
					+ schemeLineitemId + ", schemeCatId=" + schemeCatId + ", bvType=" + bvType + "]";
		}
	}
	// END Scheme E - Unit Type

	static class UnitTypeRange {
		Long first, second;
		String singleType;
		BigDecimal brokerage = BigDecimal.ZERO;
		Long schemeLineitemId, schemeCatId;
		String bvType;

		public UnitTypeRange(Long first, Long second, String singleType, BigDecimal brokerage, Long schemeLineitemId,
				Long schemeCatId, String bvType) {
			super();
			this.first = first;
			this.second = second;
			this.singleType = singleType;
			this.brokerage = brokerage;
			this.schemeLineitemId = schemeLineitemId;
			this.schemeCatId = schemeCatId;
			this.bvType = bvType;
		}

		@Override
		public String toString() {
			return "pairDouble [first=" + first + ", second=" + second + ", singleType=" + singleType + ", brokerage="
					+ brokerage + ", schemeLineitemId=" + schemeLineitemId + ", schemeCatId=" + schemeCatId
					+ ", bvType=" + bvType + "]";
		}

	}

	// Function to return the index of the range
	// in which K lies and uses binary search
	static int findNumber(pair a[], int n, long K) {
		// Linear scan: the old binary search missed the "3 or more" rule (min 0, max 3)
		// when rules are sorted by range_min, so counts >= 3 matched nothing.
		for (int mid = 0; mid < n; mid++) {
			if (a[mid] == null) {
				continue;
			}
			if (K >= a[mid].first && K <= a[mid].second && a[mid].first != a[mid].second && a[mid].first != 0
					&& a[mid].second != 0) {
				return mid;
			}
			if (K == a[mid].first && K == a[mid].second && a[mid].first != 0 && a[mid].second != 0) {
				return mid;
			}
			if (a[mid].first == 0 && a[mid].second != 0 && K >= a[mid].second) {
				return mid;
			}
		}
		return -1;
	}

	static int findSingle(pairSingle a[], String bookingSingleType) {

		String type = "";

		if (bookingSingleType != null && bookingSingleType != "null") {
			bookingSingleType = bookingSingleType.toLowerCase().replaceAll("\\s", "");
		} else {
			bookingSingleType = "";
		}

		for (int i = 0; i < a.length; i++) {
			if (a[i].singleType != null && a[i].singleType != "null") {
				type = a[i].singleType.toLowerCase().replaceAll("\\s", "");
			} else {
				type = "";
			}

			if (type.length() > 0 && bookingSingleType.length() > 0 && type.equals(bookingSingleType)) {
				return i;
			}
		}

		return -1;
	}

	static int findRange(UnitTypeRange array[], int n, long K, String unitType) {

		if (array == null || unitType == null || n <= 0) {
			return -1;
		}

		for (int i = 0; i < n; i++) {
			UnitTypeRange utr = array[i];
			if (utr != null && K >= utr.first && K <= utr.second && unitType.equals(utr.singleType)) {
				return i;
			}
		}

		// Not found
		return -1;
	}

	static BigDecimal getBV(String bvType, BigDecimal bv1, BigDecimal bv2, BigDecimal bv3) {
		BigDecimal zero = BigDecimal.ZERO;

		if (bvType.equals("BV 1")) {
			return bv1;
		} else if (bvType.equals("BV 2")) {
			return bv2;
		} else if (bvType.equals("BV 3")) {
			return bv3;
		}
		return zero;
	}

}