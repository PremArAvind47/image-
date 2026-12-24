package com.godrej.brokerage.serviceImpl;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;
import java.util.Map;
import java.util.Map.Entry;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

import javax.persistence.Tuple;
import javax.transaction.Transactional;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.modelmapper.ModelMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.godrej.brokerage.dao.BrokageComputationDao;
import com.godrej.brokerage.dao.CustomDao;
import com.godrej.brokerage.dao.MilestoneCriteriaDao;
import com.godrej.brokerage.dao.MilestoneLogDao;
import com.godrej.brokerage.dao.PropBrokerPaymentMilestoneDao;
import com.godrej.brokerage.dao.SchemeLineItemDao;
import com.godrej.brokerage.dao.SchemeMasterDao;
import com.godrej.brokerage.dto.BreakupLineDto;
import com.godrej.brokerage.dto.BreakupSchemeDto;
import com.godrej.brokerage.dto.BrokerDto;
import com.godrej.brokerage.dto.ComputationDto;
import com.godrej.brokerage.dto.ComputationReportDto;
import com.godrej.brokerage.dto.ComputationRequestDto;
import com.godrej.brokerage.dto.CreateMilestoneDto;
import com.godrej.brokerage.dto.GetComputationDto;
import com.godrej.brokerage.dto.MilestoneCriteriaDto;
import com.godrej.brokerage.dto.ProjectDto;
import com.godrej.brokerage.dto.SlabFinalizationDto;
import com.godrej.brokerage.dto.ViewBreakupDto;
import com.godrej.brokerage.dto.ViewMilestoneDto;
import com.godrej.brokerage.entity.BrokageComputationEntity;
import com.godrej.brokerage.entity.MilestoneCriteriaEntity;
import com.godrej.brokerage.entity.MilestoneLogEntity;
import com.godrej.brokerage.entity.PropBrokerPaymentMilestoneEntity;
import com.godrej.brokerage.entity.SchemeLineitemEntity;
import com.godrej.brokerage.entity.SchemeMasterEntity;
import com.godrej.brokerage.entity.SchemeTypeEntity;
import com.godrej.brokerage.exception.ResourceNotFoundException;
import com.godrej.brokerage.service.MilestoneService;
import com.godrej.brokerage.utils.Converters;
import com.godrej.brokerage.utils.ExcelExportUtil;

@Service
@Transactional
public class MilestoneServiceImpl implements MilestoneService {

	@Autowired
	private BrokageComputationDao brokageComputationDao;

	@Autowired
	private Converters converters;

	@Autowired
	private PropBrokerPaymentMilestoneDao propBrokerPaymentMilestoneDao;

	@Autowired
	private MilestoneLogDao milestoneLogDao;

	@Autowired
	private CustomDao customDao;

	@Autowired
	private SchemeLineItemDao schemeLineItemDao;

	@Autowired
	private SchemeMasterDao schemeMasterDao;

	@Autowired
	private ModelMapper modelMapper;

	@Autowired
	private MilestoneCriteriaDao milestoneCriteriaDao;

	BigDecimal totalEligibleAdditionalBrokeragePct, totalEligibleAdditionalBrokerageInr,
			totalAdditionalBrokeragePerSlabPct, totalAddtionalBrokeragePerSlabInr = BigDecimal.ZERO;

	String response = "";

	private static final Logger logger = LoggerFactory.getLogger(MilestoneServiceImpl.class);

	@Override
	public List<ViewMilestoneDto> getAllComputations(GetComputationDto getComputationDto) {

		List<String> projects = getComputationDto.getProjects().stream().map(ProjectDto::getSfid)
				.collect(Collectors.toList());

		List<String> brokers = getComputationDto.getBrokers().stream().map(BrokerDto::getPanNumber)
				.collect(Collectors.toList());

		List<ViewMilestoneDto> list = new LinkedList<>();
		ViewMilestoneDto milestoneComputationDto = new ViewMilestoneDto();
		List<MilestoneCriteriaDto> milestoneCriteria = new LinkedList<>();
		List<ComputationDto> computaionList = new ArrayList<>();

		// Fetch computations
		List<Tuple> result = brokageComputationDao.getComputaionData(brokers, projects,
				getComputationDto.getSchemeId());

		// Extract booking IDs to fetch milestone amounts
		List<String> bookingSfids = result.stream().map(data -> (String) data.get("bookingSfid"))
				.collect(Collectors.toList());

		// Fetch all milestone amounts in a single query
		Map<String, BigDecimal> milestoneAmounts = customDao.getTotalMilestoneAmounts(bookingSfids,
				getComputationDto.getSchemeId());

		// Process computations
		result.forEach(data -> {
			ComputationDto dto = converters.tupleToComputationDto(data);

			BigDecimal existingMilestoneAmount = milestoneAmounts.getOrDefault(dto.getBookingSfid(), BigDecimal.ZERO);

			BigDecimal milestoneAmountAchieved = dto.getMilestoneAmountAchieved();
			long existingMilestoneAmountLong = existingMilestoneAmount.longValue();
			long differenceAmountLong = milestoneAmountAchieved
					.subtract(BigDecimal.valueOf(existingMilestoneAmountLong)).longValue();
			BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);

			dto.setExistingMilestoneAmount(existingMilestoneAmount);
			dto.setDifferenceAmount(differenceAmount); // Set the rounded value

			computaionList.add(dto);
		});

		// Fetch milestone creation criteria
		Long schemeId = getComputationDto.getSchemeId();
		Optional<SchemeMasterEntity> optionalEntity = this.schemeMasterDao.findById(schemeId);

		optionalEntity.ifPresent(schemeMasterEntity -> {
			List<MilestoneCriteriaEntity> milestoneCriteriaEntityList = this.milestoneCriteriaDao
					.findBySchemeId(schemeMasterEntity);

			milestoneCriteriaEntityList.forEach(milestone -> {
				MilestoneCriteriaDto map = modelMapper.map(milestone, MilestoneCriteriaDto.class);
				milestoneCriteria.add(map);
			});
		});

		// Set data to MilestoneComputationDto
		milestoneComputationDto.setComputations(computaionList);
		milestoneComputationDto.setMilestoneCreationCriteria(milestoneCriteria);
		list.add(milestoneComputationDto);

		return list;
	}

	@Override
	public List<ComputationReportDto> getComputationsForSubschemeReport(GetComputationDto getComputationDto) {

		List<String> projects = getComputationDto.getProjects().stream().map(ProjectDto::getSfid)
				.collect(Collectors.toList());

		List<String> brokers = getComputationDto.getBrokers().stream().map(BrokerDto::getPanNumber)
				.collect(Collectors.toList());

		List<ComputationReportDto> computationList = new ArrayList<>();

		// Fetch computations
		List<Tuple> result = brokageComputationDao.getComputationDataForSubschemeReport(brokers, projects,
				getComputationDto.getSchemeId());

		// Extract booking IDs to fetch milestone amounts
		List<String> bookingSfids = result.stream().map(data -> (String) data.get("bookingSfid"))
				.collect(Collectors.toList());

		// Fetch all milestone amounts in a single query
		Map<String, BigDecimal> milestoneAmounts = customDao.getTotalMilestoneAmounts(bookingSfids,
				getComputationDto.getSchemeId());

		// Process computations
		result.forEach(data -> {
			ComputationReportDto dto = converters.tupleToComputationReportDto(data);

			BigDecimal existingMilestoneAmount = milestoneAmounts.getOrDefault(dto.getBookingSfid(), BigDecimal.ZERO);

			BigDecimal milestoneAmountAchieved = dto.getMilestoneAmountAchieved();
			long existingMilestoneAmountLong = existingMilestoneAmount.longValue();
			long differenceAmountLong = milestoneAmountAchieved
					.subtract(BigDecimal.valueOf(existingMilestoneAmountLong)).longValue();
			BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);

			dto.setExistingMilestoneAmount(existingMilestoneAmount);
			dto.setDifferenceAmount(differenceAmount); // Set the rounded value

			computationList.add(dto);
		});

		return computationList;
	}

	@Override
	public String createMilestones(CreateMilestoneDto createMilestoneDto, long userId) throws Exception {

		response = "";

		logger.info("Create milestone model is {}", createMilestoneDto);

		Map<String, SlabFinalizationDto> slabMap = createMilestoneDto.getSlabFinalizationCriteria().stream()
				.collect(Collectors.toMap(SlabFinalizationDto::getBrokerCategory, x -> x));

		createMilestoneDto.getViewMilestones().forEach(viewControllerDto -> {
			MilestoneLogEntity milestoneLog = new MilestoneLogEntity();
			String schemeTypeId = "";

			String lineItemId = "";
			String brokerCategory = "";

			try {

				if (viewControllerDto.getDifferenceAmount().compareTo(BigDecimal.ZERO) < 0) {
					throw new IllegalArgumentException(
							"Milestone amount cannot be negative for booking: " + viewControllerDto.getBookingName());
				}
				if (viewControllerDto.getBrokerCategory().equalsIgnoreCase("INSTAPAY")
						|| viewControllerDto.getBrokerCategory().equalsIgnoreCase("PP - PLATINUM")
						|| viewControllerDto.getBrokerCategory().equalsIgnoreCase("PP - GOLD")) {
					for (Entry<String, SlabFinalizationDto> map : slabMap.entrySet()) {

						if (map.getKey().equalsIgnoreCase("INSTAPAY")) {
							brokerCategory = map.getKey();
							break;
						}

						else if (map.getKey().equalsIgnoreCase("PP - PLATINUM")) {
							brokerCategory = map.getKey();
							break;
						}

						else if (map.getKey().equalsIgnoreCase("PP - GOLD")) {
							brokerCategory = map.getKey();
							break;
						}
					}

				} else {
					brokerCategory = viewControllerDto.getBrokerCategory();
				}

				logger.info("Creating milestone for booking name :: {} for broker{} and project {} ",
						viewControllerDto.getBookingName(), viewControllerDto.getBrokerName(),
						viewControllerDto.getProjectName());
				List<Object[]> dataForMilestoneCreation = customDao
						.getDataForMilestoneCreation(viewControllerDto.getBookingSfid());

				List<String[]> milestoneData = converters.convertListObjectArrToListStringArr(dataForMilestoneCreation);

				PropBrokerPaymentMilestoneEntity brokerMilestoneEntity = new PropBrokerPaymentMilestoneEntity();

				brokerMilestoneEntity.setPropstrengthBrokerageTypeC("Additional Brokerage");
				brokerMilestoneEntity.setPropstrengthPropertyNameC(viewControllerDto.getPropertyName());
				brokerMilestoneEntity.setPropstrengthBrokerageDueRsC(viewControllerDto.getDifferenceAmount());
				brokerMilestoneEntity.setPropstrengthActiveC(true);
				SlabFinalizationDto appliedSlab = slabMap.get(brokerCategory);
				brokerMilestoneEntity.setPropstrengthRegistrationDateCriteriaApplicableC(appliedSlab.isRegistration());
				brokerMilestoneEntity.setStampDutyDateCriteriaApplicableC(appliedSlab.isStampDuty());
				brokerMilestoneEntity.setPropstrengthAmountPaidByCustomerC(appliedSlab.getReleaseTriggerValue());
				brokerMilestoneEntity.setPropstrengthBookingIdC(viewControllerDto.getBookingSfid());
				brokerMilestoneEntity.setPropstrengthBrokerageDueC(new BigDecimal(100));
				brokerMilestoneEntity.setPropstrengthApplicantNameC(milestoneData.get(0)[1]);
				brokerMilestoneEntity.setTaxCodeC(milestoneData.get(0)[2]);
				BigDecimal schemeId = viewControllerDto.getSchemeId();
				if (schemeId == null) {
					throw new IllegalArgumentException("Please provide scheme id");
				}
				Boolean flag = this.schemeMasterDao.existsByIdAndIsActive(schemeId.longValue(), "Y");
				if (!flag) {
					throw new ResourceNotFoundException("This scheme is Inactive");
				}
				BigDecimal existingMilestoneAmount = customDao.getTotalMilestoneAmount(viewControllerDto.getBookingSfid(),
						schemeId.longValue());
				long differenceAmountLong = viewControllerDto.getMilestoneAmountAchieved()
						.subtract(BigDecimal.valueOf(existingMilestoneAmount.longValue())).longValue();
				if (differenceAmountLong <= 0) {
					logger.info("Milestone already created for booking name :: {}, existing amount {}, skipping",
							viewControllerDto.getBookingName(), existingMilestoneAmount);
					response = response + " Milestone already created for booking :: "
							+ viewControllerDto.getBookingName();
					return;
				}
				BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);
				viewControllerDto.setExistingMilestoneAmount(existingMilestoneAmount);
				viewControllerDto.setDifferenceAmount(differenceAmount);
				brokerMilestoneEntity.setPropstrengthBrokerageDueRsC(differenceAmount);
				double schemeCode = schemeId.doubleValue();
				brokerMilestoneEntity.setSchemeCode(schemeCode);
				milestoneLog = modelMapper.map(brokerMilestoneEntity, MilestoneLogEntity.class);

				brokerMilestoneEntity.setCreatedById("005900000018kpYAAQ");

				milestoneLog.setId(0);
				milestoneLog.setCreatedBy(userId);
				// milestoneLog.setSchemeId(viewControllerDto.getSchemeId());
				milestoneLog.setBookingSfid(viewControllerDto.getBookingSfid());
				milestoneLog.setMaxEligibility(viewControllerDto.getMaxEligibility());
				milestoneLog.setMilestoneAmountAchieved(viewControllerDto.getMilestoneAmountAchieved());
				milestoneLog.setMilestoneCreatedOff(viewControllerDto.getExistingMilestoneAmount());
				milestoneLog.setBalanaceAdditionalBrokerage(viewControllerDto.getDifferenceAmount());
				milestoneLog.setBrokerSfid(viewControllerDto.getBrokerSfid());
				milestoneLog.setPropertySfid(viewControllerDto.getPropertySfid());
				milestoneLog.setPropstrengthBrokerageDueC(new BigDecimal(100));
				milestoneLog.setPropstrengthApplicantNameC(milestoneData.get(0)[1]);

//				List<BrokageComputationEntity> computationList = brokageComputationDao
//						.findByBookingSfidAndIsactive(viewControllerDto.getBookingSfid(), "Y");
				List<BrokageComputationEntity> computationList;
				Optional<SchemeMasterEntity> optional = schemeMasterDao.findById(schemeId.longValue());
				if (optional.isPresent()) {
					computationList = brokageComputationDao.findByBookingSfidAndIsactiveAndScheme(
							viewControllerDto.getBookingSfid(), "Y", optional.get());
				} else {
					computationList = brokageComputationDao
							.findByBookingSfidAndIsactive(viewControllerDto.getBookingSfid(), "Y");
				}

				if (!computationList.isEmpty()) {

					schemeTypeId = computationList.stream().filter(x -> x.getSchemeCategory() != null)
							.map(x -> String.valueOf(x.getSchemeCategory().getId())).collect(Collectors.joining(","));

					lineItemId = computationList.stream().filter(x -> x.getSchemeLineItem() != null)
							.map(x -> String.valueOf(x.getSchemeLineItem().getId())).collect(Collectors.joining(","));
				}

				milestoneLog.setSchemeTypeId(schemeTypeId);
				milestoneLog.setLineItemId(lineItemId);
				logger.info("Entity data for milestone creation {}", brokerMilestoneEntity);
				propBrokerPaymentMilestoneDao.save(brokerMilestoneEntity);
				milestoneLog.setMilestoneCreated(true);
				milestoneLogDao.save(milestoneLog);
				response = (response.isEmpty()) ? " SUCCESS for Booking " + viewControllerDto.getBookingName()
						: (response + " ,  " + viewControllerDto.getBookingName());

			}

			catch (Exception e) {

				if (e instanceof ResourceNotFoundException || e instanceof IllegalArgumentException) {
					throw e;
				}
				e.printStackTrace();

				logger.error(
						"Error in Creating milestone for booking name :: {} for broker{} and project {} is :::: {} ",
						viewControllerDto.getBookingName(), viewControllerDto.getBrokerName(),
						viewControllerDto.getProjectName(), e.getMessage());
				logger.error(Arrays.toString(e.getStackTrace()));
				milestoneLog.setErrorMsg(e.getMessage());
				milestoneLog.setMilestoneCreated(false);
				milestoneLogDao.save(milestoneLog);
				response = response + " Milestone not created for booking :: " + viewControllerDto.getBookingName();
			}

		});

		return response;
	}

	@Override
	public ViewBreakupDto getBookingBySfid(String bookingSfid) {

		ViewBreakupDto viewBreakupDto = new ViewBreakupDto();

		totalEligibleAdditionalBrokeragePct = BigDecimal.ZERO;
		totalEligibleAdditionalBrokerageInr = BigDecimal.ZERO;
		totalAdditionalBrokeragePerSlabPct = BigDecimal.ZERO;
		totalAddtionalBrokeragePerSlabInr = BigDecimal.ZERO;

		List<BreakupSchemeDto> breakupSchemeList = new ArrayList<>();

		try {
			viewBreakupDto = customDao.getBreakupDataByBookingSfid(bookingSfid);

			List<BrokageComputationEntity> computationList = brokageComputationDao
					.findByBookingSfidAndIsactive(bookingSfid, "Y");

			if (!computationList.isEmpty()) {

				Map<Long, BrokageComputationEntity> computationMap = computationList.stream().collect(
						HashMap<Long, BrokageComputationEntity>::new,
						(m, v) -> m.put((v.getSchemeLineItem() != null) ? v.getSchemeLineItem().getId() : 0, v),
						HashMap::putAll);

				viewBreakupDto.setMaxEligibility(computationList.get(0).getMaxEligibility());
				viewBreakupDto.setMaxEligibilityPct(computationList.get(0).getMaxEligibilityPct());
				viewBreakupDto.setMilestoneAmountAchieved(computationList.get(0).getMilestoneAmountAchieved());
				viewBreakupDto.setMilestoneAmountAchievedPct(computationList.get(0).getMilestoneAmountAchievedPct());

				SchemeMasterEntity schemeMasterEntity = computationList.get(0).getSchemeLineItem().getSchemeId();

				List<SchemeLineitemEntity> lineItemEntityList = schemeLineItemDao.findBySchemeId(schemeMasterEntity);

				Map<SchemeTypeEntity, List<SchemeLineitemEntity>> groupedLineItem = lineItemEntityList.stream()
						.collect(Collectors.groupingBy(SchemeLineitemEntity::getSchemeCategory));

				groupedLineItem.forEach((schemeType, lineItemList) -> {
					BreakupSchemeDto breakupSchemeDto = new BreakupSchemeDto();
					breakupSchemeDto.setSchemeId(lineItemList.get(0).getSchemeId().getId());
					breakupSchemeDto.setSchemeName(lineItemList.get(0).getSchemeId().getSchemeName());
					breakupSchemeDto.setSchemeType(lineItemList.get(0).getSchemeCategory().getName());
					breakupSchemeDto.setSchemeTypeId(lineItemList.get(0).getSchemeCategory().getId());
					breakupSchemeDto.setBv(lineItemList.get(0).getBvAgreementAmountBookingLevel());

					List<BreakupLineDto> breakupLineList = new ArrayList<>();

					lineItemList.forEach(item -> {

						BreakupLineDto breakupLineDto = new BreakupLineDto();

						if (computationMap.containsKey(item.getId())) {

							breakupSchemeDto.setEligibleAdditionalBrokeragePct(
									computationMap.get(item.getId()).getMaxSubschemeEligibilityPct());
							breakupSchemeDto.setEligibleAdditionalBrokerageInr(
									computationMap.get(item.getId()).getMaxSubschemeEligibility());
							breakupSchemeDto.setAdditionalBrokeragePerSlabPct(
									computationMap.get(item.getId()).getMilestoneSubschemeAchievedPct());
							breakupSchemeDto.setAddtionalBrokeragePerSlabInr(
									computationMap.get(item.getId()).getMilestoneAmountAchieved());

							if (computationMap.get(item.getId()).getMaxSubschemeEligibilityPct() != null) {
								totalEligibleAdditionalBrokeragePct = totalEligibleAdditionalBrokeragePct
										.add(computationMap.get(item.getId()).getMaxSubschemeEligibilityPct());
							}

							if (computationMap.get(item.getId()).getMaxSubschemeEligibility() != null) {
								totalEligibleAdditionalBrokerageInr = totalEligibleAdditionalBrokerageInr
										.add(computationMap.get(item.getId()).getMaxSubschemeEligibility());
							}

							if (computationMap.get(item.getId()).getMilestoneSubschemeAchievedPct() != null) {
								totalAdditionalBrokeragePerSlabPct = totalAdditionalBrokeragePerSlabPct
										.add(computationMap.get(item.getId()).getMilestoneSubschemeAchievedPct());
							}

							if (computationMap.get(item.getId()).getMilestoneAmountAchieved() != null) {
								totalAddtionalBrokeragePerSlabInr = totalAddtionalBrokeragePerSlabInr
										.add(computationMap.get(item.getId()).getMilestoneAmountAchieved());
							}

							breakupLineDto = converters.dataToBreakupLineDto(item, computationMap.get(item.getId()));

						} else {
							breakupLineDto = converters.dataToBreakupLineDto(item, null);

						}

						breakupLineList.add(breakupLineDto);

					});

					breakupSchemeDto.setBreakupLineItem(breakupLineList);
					breakupSchemeList.add(breakupSchemeDto);

				});

			}

			viewBreakupDto.setTotalEligibleAdditionalBrokeragePct(totalEligibleAdditionalBrokeragePct);
			viewBreakupDto.setTotalEligibleAdditionalBrokerageInr(totalEligibleAdditionalBrokerageInr);
			viewBreakupDto.setTotalAdditionalBrokeragePerSlabPct(totalAdditionalBrokeragePerSlabPct);
			viewBreakupDto.setTotalAddtionalBrokeragePerSlabInr(totalAddtionalBrokeragePerSlabInr);

			viewBreakupDto.setBreakupSchemes(breakupSchemeList);

		} catch (Exception e) {
			e.printStackTrace();
			return null;
		}

		return viewBreakupDto;
	}

	@Override
	public ViewBreakupDto getBookingBySfid(String bookingSfid, Long schemeId) throws Exception {

		if (bookingSfid.length() != 18) {
			throw new ResourceNotFoundException("Please provide valid 18 digit Booking SFID");
		}
		ViewBreakupDto viewBreakupDto = new ViewBreakupDto();

		totalEligibleAdditionalBrokeragePct = BigDecimal.ZERO;
		totalEligibleAdditionalBrokerageInr = BigDecimal.ZERO;
		totalAdditionalBrokeragePerSlabPct = BigDecimal.ZERO;
		totalAddtionalBrokeragePerSlabInr = BigDecimal.ZERO;

		List<BreakupSchemeDto> breakupSchemeList = new ArrayList<>();

		try {

			viewBreakupDto = customDao.getBreakupDataByBookingSfid(bookingSfid);

			Optional<SchemeMasterEntity> schemeMaster = this.schemeMasterDao.findById(schemeId);

			List<BrokageComputationEntity> computationList = new LinkedList<>();
			System.err.println(schemeMaster.get().getId());
			if (schemeMaster.isPresent()) {
				computationList = brokageComputationDao.findByBookingSfidAndIsactiveAndScheme(bookingSfid, "Y",
						schemeMaster.get());
			}

			if (!computationList.isEmpty()) {

				Map<Long, BrokageComputationEntity> computationMap = computationList.stream().collect(
						HashMap<Long, BrokageComputationEntity>::new,
						(m, v) -> m.put((v.getSchemeLineItem() != null) ? v.getSchemeLineItem().getId() : 0, v),
						HashMap::putAll);

				viewBreakupDto.setMaxEligibility(computationList.get(0).getMaxEligibility());
				viewBreakupDto.setMaxEligibilityPct(computationList.get(0).getMaxEligibilityPct());
				viewBreakupDto.setMilestoneAmountAchieved(computationList.get(0).getMilestoneAmountAchieved());
				viewBreakupDto.setMilestoneAmountAchievedPct(computationList.get(0).getMilestoneAmountAchievedPct());

				List<SchemeLineitemEntity> lineItemEntityList = schemeLineItemDao.findBySchemeId(schemeMaster.get());

				Map<SchemeTypeEntity, List<SchemeLineitemEntity>> groupedLineItem = lineItemEntityList.stream()
						.collect(Collectors.groupingBy(SchemeLineitemEntity::getSchemeCategory));

				groupedLineItem.forEach((schemeType, lineItemList) -> {
					BreakupSchemeDto breakupSchemeDto = new BreakupSchemeDto();
					breakupSchemeDto.setSchemeId(lineItemList.get(0).getSchemeId().getId());
					breakupSchemeDto.setSchemeName(lineItemList.get(0).getSchemeId().getSchemeName());
					breakupSchemeDto.setSchemeType(lineItemList.get(0).getSchemeCategory().getName());
					breakupSchemeDto.setSchemeTypeId(lineItemList.get(0).getSchemeCategory().getId());
					breakupSchemeDto.setBv(lineItemList.get(0).getBvAgreementAmountBookingLevel());

					List<BreakupLineDto> breakupLineList = new ArrayList<>();

					lineItemList.forEach(item -> {

						BreakupLineDto breakupLineDto = new BreakupLineDto();

						if (computationMap.containsKey(item.getId())) {

							breakupSchemeDto.setEligibleAdditionalBrokeragePct(
									computationMap.get(item.getId()).getMaxSubschemeEligibilityPct());
							breakupSchemeDto.setEligibleAdditionalBrokerageInr(
									computationMap.get(item.getId()).getMaxSubschemeEligibility());
							breakupSchemeDto.setAdditionalBrokeragePerSlabPct(
									computationMap.get(item.getId()).getMilestoneSubschemeAchievedPct());
							breakupSchemeDto.setAddtionalBrokeragePerSlabInr(
									computationMap.get(item.getId()).getMilestoneSubschemeAchieved());

							if (computationMap.get(item.getId()).getMaxSubschemeEligibilityPct() != null) {
								totalEligibleAdditionalBrokeragePct = totalEligibleAdditionalBrokeragePct
										.add(computationMap.get(item.getId()).getMaxSubschemeEligibilityPct());
							}

							if (computationMap.get(item.getId()).getMaxSubschemeEligibility() != null) {
								totalEligibleAdditionalBrokerageInr = totalEligibleAdditionalBrokerageInr
										.add(computationMap.get(item.getId()).getMaxSubschemeEligibility());
							}

							if (computationMap.get(item.getId()).getMilestoneSubschemeAchievedPct() != null) {
								totalAdditionalBrokeragePerSlabPct = totalAdditionalBrokeragePerSlabPct
										.add(computationMap.get(item.getId()).getMilestoneSubschemeAchievedPct());
							}

							if (computationMap.get(item.getId()).getMilestoneSubschemeAchieved() != null) {
								totalAddtionalBrokeragePerSlabInr = totalAddtionalBrokeragePerSlabInr
										.add(computationMap.get(item.getId()).getMilestoneSubschemeAchieved());
							}
							BrokageComputationEntity brokageComputationEntity = computationMap.get(item.getId());
							System.err.println(item);
							System.err.println(brokageComputationEntity.toString());

							breakupLineDto = converters.dataToBreakupLineDto(item, computationMap.get(item.getId()));

						} else {
							breakupLineDto = converters.dataToBreakupLineDto(item, null);

						}

						breakupLineList.add(breakupLineDto);

					});

					breakupSchemeDto.setBreakupLineItem(breakupLineList);
					breakupSchemeList.add(breakupSchemeDto);

				});

			}

			viewBreakupDto.setTotalEligibleAdditionalBrokeragePct(totalEligibleAdditionalBrokeragePct);
			viewBreakupDto.setTotalEligibleAdditionalBrokerageInr(totalEligibleAdditionalBrokerageInr);
			viewBreakupDto.setTotalAdditionalBrokeragePerSlabPct(totalAdditionalBrokeragePerSlabPct);
			viewBreakupDto.setTotalAddtionalBrokeragePerSlabInr(totalAddtionalBrokeragePerSlabInr);

			viewBreakupDto.setBreakupSchemes(breakupSchemeList);

		} catch (Exception e) {
			e.printStackTrace();
			return null;
		}

		return viewBreakupDto;
	}

//	@Override
//	public List<MultipartFile> getMilestoneDataFiles(ComputationRequestDto computationDto) throws Exception {
//
////		List<String> projects = computationDto.getProjects().stream().map(ProjectDto::getSfid)
////				.collect(Collectors.toList());
////		List<String> brokers = computationDto.getBrokers().stream().map(BrokerDto::getPanNumber)
////				.collect(Collectors.toList());
//
//		// Fetch computations
//
//		List<MultipartFile> files = new ArrayList<>();
//		String filename = "_Milestone_Report.xlsx";
//
//		for (int i = 0; i < computationDto.getSchemeIds().size(); i++) {
//			List<ComputationDto> computaionList = new ArrayList<>();
//			Long schemeId = computationDto.getSchemeIds().get(i);
//			List<Tuple> result = brokageComputationDao.getMilestoneComputaionData(schemeId);
//
//			// Process computations
//			result.forEach(data -> {
//				System.out.println(data.get("bookingName") + "::::::::" + data.get("international"));
//
//				ComputationDto dto = converters.tupleToComputationDto(data);
//				BigDecimal existingMilestoneAmount = customDao.getTotalMilestoneAmount(dto.getBookingSfid(), schemeId);
//
//				BigDecimal milestoneAmountAchieved = dto.getMilestoneAmountAchieved();
//				long existingMilestoneAmountLong = existingMilestoneAmount.longValue();
//				long differenceAmountLong = milestoneAmountAchieved
//						.subtract(BigDecimal.valueOf(existingMilestoneAmountLong)).longValue();
//				BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);
//
//				dto.setExistingMilestoneAmount(existingMilestoneAmount);
//				dto.setDifferenceAmount(differenceAmount);
//				computaionList.add(dto);
//			});
//			XSSFWorkbook xssfWorkbook = new XSSFWorkbook();
//			ExcelExportUtil excelExportUtil = new ExcelExportUtil(xssfWorkbook, xssfWorkbook.createSheet());
//			MultipartFile multipartFile = excelExportUtil.exportToMultipartFile(computaionList,
//					computaionList.get(0).getSchemeName() + filename);
//
//			files.add(multipartFile);
//		}
//		return files;
//	}

//	@Override
//	public List<MultipartFile> getMilestoneDataFiles(ComputationRequestDto computationDto) throws Exception {
//
//		List<MultipartFile> files = new ArrayList<>();
//		String filename = "_Milestone_Report.xlsx";
//
//		// Create a thread pool with the size equal to the number of scheme IDs
//		ExecutorService executor = Executors.newFixedThreadPool(computationDto.getSchemeIds().size());
//
//		// List to hold Future objects for the tasks
//		List<Future<MultipartFile>> futures = new ArrayList<>();
//
//		for (Long schemeId : computationDto.getSchemeIds()) {
//			Callable<MultipartFile> task = () -> {
//				List<ComputationDto> computationList = new ArrayList<>();
//				List<Tuple> result = brokageComputationDao.getMilestoneComputaionData(schemeId);
//
//				// Process computations
//				result.forEach(data -> {
//					System.out.println(data.get("bookingName") + "::::::::" + data.get("international"));
//
//					ComputationDto dto = converters.tupleToComputationDto(data);
//					BigDecimal existingMilestoneAmount = customDao.getTotalMilestoneAmount(dto.getBookingSfid(),
//							schemeId);
//
//					BigDecimal milestoneAmountAchieved = dto.getMilestoneAmountAchieved();
//					long existingMilestoneAmountLong = existingMilestoneAmount.longValue();
//					long differenceAmountLong = milestoneAmountAchieved
//							.subtract(BigDecimal.valueOf(existingMilestoneAmountLong)).longValue();
//					BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);
//
//					dto.setExistingMilestoneAmount(existingMilestoneAmount);
//					dto.setDifferenceAmount(differenceAmount);
//					computationList.add(dto);
//				});
//
//				XSSFWorkbook xssfWorkbook = new XSSFWorkbook();
//				ExcelExportUtil excelExportUtil = new ExcelExportUtil(xssfWorkbook, xssfWorkbook.createSheet());
//				MultipartFile multipartFile = excelExportUtil.exportToMultipartFile(computationList,
//						computationList.get(0).getSchemeName() + filename);
//
//				return multipartFile;
//			};
//
//			// Submit the task to the executor
//			futures.add(executor.submit(task));
//		}
//
//		// Retrieve the results of the tasks
//		for (Future<MultipartFile> future : futures) {
//			try {
//				files.add(future.get());
//			} catch (InterruptedException | ExecutionException e) {
//				e.printStackTrace();
//			}
//		}
//
//		// Shut down the executor
//		executor.shutdown();
//
//		return files;
//	}

	@Override
	public List<MultipartFile> getMilestoneDataFiles(ComputationRequestDto computationDto) throws Exception {

		List<MultipartFile> files = new ArrayList<>();
		String filename = "_Milestone_Report.xlsx";

		// Create a list of CompletableFutures
		List<CompletableFuture<MultipartFile>> futures = computationDto.getSchemeIds().stream()
				.map(schemeId -> CompletableFuture.supplyAsync(() -> {
					List<ComputationDto> computationList = new ArrayList<>();
					List<Tuple> result = brokageComputationDao.getMilestoneComputaionData(schemeId);

					// Process computations
					result.forEach(data -> {
						System.out.println(data.get("bookingName") + "::::::::" + data.get("international"));

						ComputationDto dto = converters.tupleToComputationDto(data);
						BigDecimal existingMilestoneAmount = customDao.getTotalMilestoneAmount(dto.getBookingSfid(),
								schemeId);

						BigDecimal milestoneAmountAchieved = dto.getMilestoneAmountAchieved();
						long existingMilestoneAmountLong = existingMilestoneAmount.longValue();
						long differenceAmountLong = milestoneAmountAchieved
								.subtract(BigDecimal.valueOf(existingMilestoneAmountLong)).longValue();
						BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);

						dto.setExistingMilestoneAmount(existingMilestoneAmount);
						dto.setDifferenceAmount(differenceAmount);
						computationList.add(dto);
					});

					XSSFWorkbook xssfWorkbook = new XSSFWorkbook();
					ExcelExportUtil excelExportUtil = new ExcelExportUtil(xssfWorkbook, xssfWorkbook.createSheet());
					try {
						return excelExportUtil.exportToMultipartFile(computationList,
								computationList.get(0).getSchemeName() + filename);
					} catch (IOException e) {
						// TODO Auto-generated catch block
						e.printStackTrace();
						return null;
					}
				})).collect(Collectors.toList());

		// Wait for all futures to complete and collect the results
		for (CompletableFuture<MultipartFile> future : futures) {
			try {
				files.add(future.get());
			} catch (InterruptedException | ExecutionException e) {
				e.printStackTrace();
			}
		}

		return files;
	}

	@Override
	public MultipartFile getMilestoneDataFile(Long schemeId) throws Exception {

		List<ComputationDto> computaionList = new ArrayList<>();

		List<Tuple> result = brokageComputationDao.getMilestoneComputaionData(schemeId);

		// Process computations
		result.forEach(data -> {
			System.out.println(data.get("bookingName") + "::::::::" + data.get("international"));

			ComputationDto dto = converters.tupleToComputationDto(data);
			BigDecimal existingMilestoneAmount = customDao.getTotalMilestoneAmount(dto.getBookingSfid(), schemeId);

			BigDecimal milestoneAmountAchieved = dto.getMilestoneAmountAchieved();
			long existingMilestoneAmountLong = existingMilestoneAmount.longValue();
			long differenceAmountLong = milestoneAmountAchieved
					.subtract(BigDecimal.valueOf(existingMilestoneAmountLong)).longValue();
			BigDecimal differenceAmount = BigDecimal.valueOf(differenceAmountLong);

			dto.setExistingMilestoneAmount(existingMilestoneAmount);
			dto.setDifferenceAmount(differenceAmount);
			computaionList.add(dto);
		});
		XSSFWorkbook xssfWorkbook = new XSSFWorkbook();
		ExcelExportUtil excelExportUtil = new ExcelExportUtil(xssfWorkbook, xssfWorkbook.createSheet());
		String filename = "_Milestone_Report.xlsx";
		MultipartFile multipartFile = excelExportUtil.exportToMultipartFile(computaionList,
				computaionList.get(0).getSchemeName() + filename);
		return multipartFile;
	}
}
