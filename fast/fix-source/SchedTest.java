import java.text.SimpleDateFormat; import java.util.*;
public class SchedTest {
  // same lines as in StoreBrokerageServiceImpl.storeBrokerage (date part only)
  static String run(String nextS,Integer schemeInterval,String todayS,String endS,boolean fixed) throws Exception {
    SimpleDateFormat sdf=new SimpleDateFormat("yyyy-MM-dd"); Calendar cal=Calendar.getInstance();
    cal.setTime(sdf.parse(nextS)); cal.add(Calendar.DAY_OF_MONTH,schemeInterval);
    Date nextRunWithIntDate=new SimpleDateFormat("yyyy-MM-dd").parse(sdf.format(cal.getTime()));
    Date nextRunDate=sdf.parse(nextS), todayDate=sdf.parse(todayS), endDate=sdf.parse(endS);
    if(fixed){
      int catchUpStep=(schemeInterval!=null&&schemeInterval>0)?schemeInterval:1;
      while(nextRunWithIntDate.compareTo(todayDate)<=0){cal.setTime(nextRunWithIntDate);cal.add(Calendar.DAY_OF_MONTH,catchUpStep);nextRunWithIntDate=new SimpleDateFormat("yyyy-MM-dd").parse(sdf.format(cal.getTime()));}
    }
    boolean runs = fixed ? (nextRunDate.compareTo(todayDate)<=0&&nextRunDate.compareTo(endDate)<=0)
                         : (nextRunDate.compareTo(todayDate)==0&&nextRunDate.compareTo(endDate)<=0);
    return (runs?"RUNS, next run -> "+sdf.format(nextRunWithIntDate):"does NOT run");
  }
  public static void main(String[] a) throws Exception {
    String[][] c={{"2026-12-12","1","2026-12-22","2027-03-31","stuck since 12 Dec, daily"},
                  {"2026-12-22","1","2026-12-22","2027-03-31","due today, daily"},
                  {"2026-12-23","1","2026-12-22","2027-03-31","due tomorrow"},
                  {"2026-12-12","7","2026-12-22","2027-03-31","10 days behind, weekly"},
                  {"2026-12-12","0","2026-12-22","2027-03-31","interval 0"},
                  {"2026-12-12","1","2026-12-22","2026-12-01","already ended scheme"}};
    for(String[] x:c){ System.out.println(x[4]+":\n   old code: "+run(x[0],Integer.parseInt(x[1]),x[2],x[3],false)+"\n   new code: "+run(x[0],Integer.parseInt(x[1]),x[2],x[3],true)); }
  }
}
