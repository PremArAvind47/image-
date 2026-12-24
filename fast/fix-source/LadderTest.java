package com.godrej.brokerage.serviceImpl;
import java.math.BigDecimal;
import java.util.*;
public class LadderTest {
    static StoreBrokerageServiceImpl.pair p(long a,long b,String pct){
        return new StoreBrokerageServiceImpl.pair(a,b,new BigDecimal(pct),1L,2L,"x");
    }
    static String show(StoreBrokerageServiceImpl.pair[] r,long k){
        int i=StoreBrokerageServiceImpl.findNumber(r,r.length,k);
        return i==-1?"NOT FOUND (0)":r[i].brokerage.toPlainString()+"%";
    }
    static void sortByMin(StoreBrokerageServiceImpl.pair[] r){ // same order as the DB query: order by range_min ASC
        Arrays.sort(r,Comparator.comparingLong(x->x.first));
    }
    public static void main(String[] a){
        StoreBrokerageServiceImpl.pair[] manjari={p(1,1,"0.50"),p(2,2,"0.75"),p(0,3,"1.00")}; sortByMin(manjari);
        System.out.println("Manjari ladder (1->0.50, 2->0.75, 3 or more->1.00):");
        for(long k=0;k<=7;k++) System.out.println("  "+k+" bookings -> "+show(manjari,k));
        StoreBrokerageServiceImpl.pair[] five={p(1,1,"0.50"),p(2,2,"0.75"),p(3,3,"1.00"),p(4,4,"1.50"),p(0,5,"2.00")}; sortByMin(five);
        System.out.println("'5 and above 2%' ladder:");
        for(long k=0;k<=8;k++) System.out.println("  "+k+" bookings -> "+show(five,k));
        // differential test: random realistic rule sets
        Random rnd=new Random(42); int sets=0,newFinds=0,regress=0;
        for(int t=0;t<20000;t++){
            List<StoreBrokerageServiceImpl.pair> l=new ArrayList<>(); long cur=1; int n=1+rnd.nextInt(5);
            for(int i=0;i<n;i++){ int type=rnd.nextInt(2);
                if(type==0){ l.add(p(cur,cur,""+(i+1))); cur++; }
                else { long b=cur+1+rnd.nextInt(3); l.add(p(cur,b,""+(i+1))); cur=b+1; } }
            if(rnd.nextBoolean()) l.add(p(0,cur,"9"));
            StoreBrokerageServiceImpl.pair[] r=l.toArray(new StoreBrokerageServiceImpl.pair[0]); sortByMin(r); sets++;
            for(long k=0;k<=15;k++){
                int ni=StoreBrokerageServiceImpl.findNumber(r,r.length,k);
                // expected by plain definition
                int exp=-1; for(int i=0;i<r.length;i++){ var q=r[i];
                    if(q.first==0&&q.second!=0&&k>=q.second||q.first!=0&&q.second!=0&&k>=q.first&&k<=q.second){exp=i;break;} }
                if(ni!=exp) regress++;
            }
        }
        System.out.println("random rule sets tested: "+sets+", counts 0-15 each, mismatches vs plain definition: "+regress);
    }
}
